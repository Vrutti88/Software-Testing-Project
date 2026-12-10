pipeline {
    agent any

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    environment {
        APP_URL = "${params.APP_URL ?: 'https://fixmyflat-software.vercel.app/'}"
        SELENIUM_HEADLESS = 'true'
        JMETER_BIN = "${env.JMETER_HOME ? env.JMETER_HOME + '/bin/jmeter' : 'jmeter'}"
        SELENIUM_STATUS = 'NOT_RUN'
        CYPRESS_STATUS = 'NOT_RUN'
        JMETER_STATUS = 'NOT_RUN'
    }

    parameters {
        string(
            name: 'APP_URL',
            defaultValue: 'https://fixmyflat-software.vercel.app/',
            description: 'Deployed FixMyFlat Vercel Application URL under test'
        )
        string(
            name: 'LOAD_THREADS',
            defaultValue: '10',
            description: 'JMeter PERF-001 Load Test virtual users'
        )
        string(
            name: 'LOAD_DURATION',
            defaultValue: '60',
            description: 'JMeter PERF-001 Load Test duration in seconds'
        )
    }

    stages {
        stage('Stage 1: Checkout') {
            steps {
                checkout scm
                sh '''
                    echo "Workspace: $(pwd)"
                    ls -la
                    test -d selenium-automation
                    test -d cypress-automation
                    test -d jmeter
                    test -d documentation
                '''
            }
        }

        stage('Stage 2: Environment Setup') {
            steps {
                sh '''
                    set -e
                    [ -d /opt/homebrew/bin ] && export PATH="/opt/homebrew/bin:$PATH"
                    if ! java -version >/dev/null 2>&1 && [ -d /opt/homebrew/opt/openjdk@21/bin ]; then
                        export JAVA_HOME=/opt/homebrew/opt/openjdk@21
                        export PATH="$JAVA_HOME/bin:$PATH"
                    fi
                    echo "=== Verifying Build & Test Tools ==="
                    java -version
                    mvn -version
                    node -v
                    npm -v
                    if command -v google-chrome >/dev/null 2>&1; then
                        google-chrome --version
                    elif [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
                        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --version
                    else
                        echo "WARNING: Chrome binary not found on standard PATH"
                    fi
                    ${JMETER_BIN} --version
                '''
            }
        }

        stage('Stage 3: Selenium Build') {
            steps {
                dir('selenium-automation') {
                    sh '''
                        [ -d /opt/homebrew/bin ] && export PATH="/opt/homebrew/bin:$PATH"
                        if ! java -version >/dev/null 2>&1 && [ -d /opt/homebrew/opt/openjdk@21/bin ]; then
                            export JAVA_HOME=/opt/homebrew/opt/openjdk@21
                            export PATH="$JAVA_HOME/bin:$PATH"
                        fi
                        mvn -B test-compile dependency:resolve
                    '''
                }
            }
        }

        stage('Stage 4: Selenium Automation') {
            steps {
                script {
                    try {
                        dir('selenium-automation') {
                            sh """
                                [ -d /opt/homebrew/bin ] && export PATH="/opt/homebrew/bin:\$PATH"
                                if ! java -version >/dev/null 2>&1 && [ -d /opt/homebrew/opt/openjdk@21/bin ]; then
                                    export JAVA_HOME=/opt/homebrew/opt/openjdk@21
                                    export PATH="\$JAVA_HOME/bin:\$PATH"
                                fi
                                mvn -B clean test -Dapp.url=${APP_URL} -Dheadless=${SELENIUM_HEADLESS}
                            """
                        }
                        env.SELENIUM_STATUS = 'PASSED'
                    } catch (err) {
                        env.SELENIUM_STATUS = 'FAILED'
                        currentBuild.result = 'FAILURE'
                        echo "Selenium suite failed: ${err}"
                    }
                }
            }
        }

        stage('Stage 5: Cypress Automation') {
            steps {
                script {
                    try {
                        dir('cypress-automation') {
                            sh '''
                                [ -d /opt/homebrew/bin ] && export PATH="/opt/homebrew/bin:$PATH"
                                unset ELECTRON_RUN_AS_NODE
                                if [ -f package-lock.json ]; then
                                    npm ci
                                else
                                    npm install
                                fi
                                rm -f ../reports/cypress-reports/cypress-junit-*.xml
                                CYPRESS_baseUrl="${APP_URL}" npx cypress run --env slowMoDelayMs=0 --reporter junit --reporter-options "mochaFile=../reports/cypress-reports/cypress-junit-[hash].xml,toConsole=true"
                            '''
                        }
                        env.CYPRESS_STATUS = 'PASSED'
                    } catch (err) {
                        env.CYPRESS_STATUS = 'FAILED'
                        currentBuild.result = 'FAILURE'
                        echo "Cypress suite failed: ${err}"
                    }
                }
            }
        }

        stage('Stage 6: JMeter Performance Testing') {
            steps {
                script {
                    try {
                        sh '''
                            set -e
                            [ -d /opt/homebrew/bin ] && export PATH="/opt/homebrew/bin:$PATH"
                            if ! java -version >/dev/null 2>&1 && [ -d /opt/homebrew/opt/openjdk@21/bin ]; then
                                export JAVA_HOME=/opt/homebrew/opt/openjdk@21
                                export PATH="$JAVA_HOME/bin:$PATH"
                            fi
                            rm -rf jmeter/results/load-report jmeter/results/stress-report jmeter/results/spike-report
                            rm -f jmeter/results/load-results.jtl jmeter/results/stress-results.jtl jmeter/results/spike-results.jtl
                            mkdir -p jmeter/results reports/jmeter-reports reports/logs

                            echo "=== Executing PERF-001: Load Test ==="
                            ${JMETER_BIN} -n -t jmeter/FixMyFlat_LoadTest.jmx \
                                -j reports/logs/jmeter.log \
                                -Jload_threads=${LOAD_THREADS} -Jload_duration=${LOAD_DURATION} \
                                -l jmeter/results/load-results.jtl \
                                -e -o jmeter/results/load-report

                            echo "=== Executing PERF-002: Stress Test ==="
                            ${JMETER_BIN} -n -t jmeter/FixMyFlat_StressTest.jmx \
                                -j reports/logs/jmeter.log \
                                -l jmeter/results/stress-results.jtl \
                                -e -o jmeter/results/stress-report

                            echo "=== Executing PERF-003: Spike Test ==="
                            ${JMETER_BIN} -n -t jmeter/FixMyFlat_SpikeTest.jmx \
                                -j reports/logs/jmeter.log \
                                -l jmeter/results/spike-results.jtl \
                                -e -o jmeter/results/spike-report

                            cp -R jmeter/results/* reports/jmeter-reports/
                        '''
                        env.JMETER_STATUS = 'PASSED'
                    } catch (err) {
                        env.JMETER_STATUS = 'FAILED'
                        currentBuild.result = 'FAILURE'
                        echo "JMeter execution failed: ${err}"
                    }
                }
            }
        }

        stage('Stage 7: Publish Reports and Artifacts') {
            steps {
                echo 'Collecting and publishing Extent, TestNG, Cypress, JMeter, and QA documentation artifacts...'
                junit allowEmptyResults: true, skipPublishingChecks: true, testResults: 'selenium-automation/target/surefire-reports/TEST-*.xml,reports/cypress-reports/*.xml'
                archiveArtifacts artifacts: 'reports/**/*,cypress-automation/cypress/screenshots/**/*,jmeter/results/**/*,documentation/**/*', allowEmptyArchive: true
            }
        }

        stage('Stage 8: Final Build Status') {
            steps {
                script {
                    echo "============================================="
                    echo "         FIXMYFLAT CI PIPELINE SUMMARY       "
                    echo "============================================="
                    echo "AUT URL         : ${env.APP_URL}"
                    echo "Selenium Result : ${env.SELENIUM_STATUS}"
                    echo "Cypress Result  : ${env.CYPRESS_STATUS}"
                    echo "JMeter Result   : ${env.JMETER_STATUS}"
                    echo "Overall Result  : ${currentBuild.currentResult}"
                    echo "============================================="

                    if (env.SELENIUM_STATUS == 'FAILED' || env.CYPRESS_STATUS == 'FAILED' || env.JMETER_STATUS == 'FAILED') {
                        error("One or more test suites failed. Marking Jenkins build as FAILURE.")
                    }
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'reports/**/*,cypress-automation/cypress/screenshots/**/*,jmeter/results/**/*,documentation/**/*', allowEmptyArchive: true
        }
    }
}
