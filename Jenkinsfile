pipeline {
    agent any

    options {
        timestamps()
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    parameters {
        string(
            name: 'APP_URL',
            defaultValue: 'https://fixmyflat-76a9a.web.app/',
            description: 'Deployed FixMyFlat Firebase Hosting Application URL under test'
        )
        booleanParam(
            name: 'RUN_JMETER',
            defaultValue: true,
            description: 'Execute conservative JMeter static-asset performance plans against Firebase Hosting'
        )
        booleanParam(
            name: 'USE_STAFF_CREDENTIALS',
            defaultValue: false,
            description: 'Bind Jenkins credentials (fmf-manager-creds, fmf-tech-creds) to execute SEL-005/006 and CYP-006/007'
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

    environment {
        APP_URL = "${params.APP_URL ?: 'https://fixmyflat-76a9a.web.app/'}"
        SELENIUM_HEADLESS = 'true'
        JMETER_BIN = "${env.JMETER_HOME ? env.JMETER_HOME + '/bin/jmeter' : 'jmeter'}"
        SELENIUM_STATUS = 'NOT_RUN'
        CYPRESS_STATUS = 'NOT_RUN'
        JMETER_STATUS = 'NOT_RUN'
    }

    stages {
        stage('Stage 1: Checkout') {
            steps {
                checkout scm
                sh '''
                    set -e
                    echo "Workspace: $(pwd)"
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
                    for dir in /usr/local/bin /opt/homebrew/bin; do
                        [ -d "$dir" ] && export PATH="$dir:$PATH"
                    done

                    if [ -z "${JAVA_HOME:-}" ] || [ ! -x "${JAVA_HOME}/bin/java" ]; then
                        for candidate in /opt/homebrew/opt/openjdk@21 /usr/lib/jvm/java-21-openjdk-amd64 /usr/lib/jvm/temurin-21-jdk; do
                            if [ -x "$candidate/bin/java" ]; then
                                export JAVA_HOME="$candidate"
                                export PATH="$JAVA_HOME/bin:$PATH"
                                break
                            fi
                        done
                    fi

                    CHROME_FOUND=""
                    for browser in google-chrome chromium chromium-browser chrome; do
                        if command -v "$browser" >/dev/null 2>&1; then
                            CHROME_FOUND="$(command -v "$browser")"
                            break
                        fi
                    done
                    if [ -z "$CHROME_FOUND" ] && [ -x "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" ]; then
                        CHROME_FOUND="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
                    fi

                    echo "=== Verifying Build & Test Tools ==="
                    java -version
                    mvn -version
                    node -v
                    npm -v
                    if [ -n "$CHROME_FOUND" ]; then
                        "$CHROME_FOUND" --version
                    else
                        echo "WARNING: Chrome/Chromium binary not detected on standard PATH (set CHROME_BIN if custom)"
                    fi
                    if command -v "${JMETER_BIN}" >/dev/null 2>&1 || [ -x "${JMETER_BIN}" ]; then
                        "${JMETER_BIN}" --version
                    else
                        echo "WARNING: JMeter not found on PATH / JMETER_HOME"
                    fi
                '''
            }
        }

        stage('Stage 3: Selenium Build') {
            steps {
                dir('selenium-automation') {
                    sh '''
                        set -e
                        for dir in /usr/local/bin /opt/homebrew/bin; do
                            [ -d "$dir" ] && export PATH="$dir:$PATH"
                        done
                        if [ -z "${JAVA_HOME:-}" ] && [ -x "/opt/homebrew/opt/openjdk@21/bin/java" ]; then
                            export JAVA_HOME="/opt/homebrew/opt/openjdk@21"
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
                        def runMavenTests = {
                            dir('selenium-automation') {
                                sh '''
                                    set -eu
                                    for dir in /usr/local/bin /opt/homebrew/bin; do
                                        [ -d "$dir" ] && export PATH="$dir:$PATH"
                                    done
                                    if [ -z "${JAVA_HOME:-}" ] && [ -x "/opt/homebrew/opt/openjdk@21/bin/java" ]; then
                                        export JAVA_HOME="/opt/homebrew/opt/openjdk@21"
                                        export PATH="$JAVA_HOME/bin:$PATH"
                                    fi
                                    set +x
                                    mvn -B clean test -Dapp.url="${APP_URL}" -Dheadless="${SELENIUM_HEADLESS}"
                                '''
                            }
                        }

                        if (params.USE_STAFF_CREDENTIALS) {
                            withCredentials([
                                usernamePassword(credentialsId: 'fmf-manager-creds', usernameVariable: 'FMF_MANAGER_EMAIL', passwordVariable: 'FMF_MANAGER_PASSWORD'),
                                usernamePassword(credentialsId: 'fmf-tech-creds', usernameVariable: 'FMF_TECH_EMAIL', passwordVariable: 'FMF_TECH_PASSWORD')
                            ]) {
                                runMavenTests()
                            }
                        } else {
                            runMavenTests()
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
                        def runCypressTests = {
                            dir('cypress-automation') {
                                sh '''
                                    set -eu
                                    for dir in /usr/local/bin /opt/homebrew/bin; do
                                        [ -d "$dir" ] && export PATH="$dir:$PATH"
                                    done
                                    unset ELECTRON_RUN_AS_NODE
                                    if [ -f package-lock.json ]; then
                                        npm ci
                                    else
                                        npm install
                                    fi
                                    rm -f ../reports/cypress-reports/cypress-junit-*.xml
                                    set +x
                                    [ -n "${FMF_MANAGER_EMAIL:-}" ] && export CYPRESS_FMF_MANAGER_EMAIL="${FMF_MANAGER_EMAIL}"
                                    [ -n "${FMF_MANAGER_PASSWORD:-}" ] && export CYPRESS_FMF_MANAGER_PASSWORD="${FMF_MANAGER_PASSWORD}"
                                    [ -n "${FMF_TECH_EMAIL:-}" ] && export CYPRESS_FMF_TECH_EMAIL="${FMF_TECH_EMAIL}"
                                    [ -n "${FMF_TECH_PASSWORD:-}" ] && export CYPRESS_FMF_TECH_PASSWORD="${FMF_TECH_PASSWORD}"
                                    CYPRESS_baseUrl="${APP_URL}" npx cypress run --env slowMoDelayMs=0 --reporter junit --reporter-options "mochaFile=../reports/cypress-reports/cypress-junit-[hash].xml,toConsole=true"
                                '''
                            }
                        }

                        if (params.USE_STAFF_CREDENTIALS) {
                            withCredentials([
                                usernamePassword(credentialsId: 'fmf-manager-creds', usernameVariable: 'FMF_MANAGER_EMAIL', passwordVariable: 'FMF_MANAGER_PASSWORD'),
                                usernamePassword(credentialsId: 'fmf-tech-creds', usernameVariable: 'FMF_TECH_EMAIL', passwordVariable: 'FMF_TECH_PASSWORD')
                            ]) {
                                runCypressTests()
                            }
                        } else {
                            runCypressTests()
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
                    if (!params.RUN_JMETER) {
                        env.JMETER_STATUS = 'SKIPPED'
                        echo 'JMeter execution skipped because RUN_JMETER=false.'
                        return
                    }
                    try {
                        sh '''
                            set -e
                            for dir in /usr/local/bin /opt/homebrew/bin; do
                                [ -d "$dir" ] && export PATH="$dir:$PATH"
                            done
                            if [ -z "${JAVA_HOME:-}" ] && [ -x "/opt/homebrew/opt/openjdk@21/bin/java" ]; then
                                export JAVA_HOME="/opt/homebrew/opt/openjdk@21"
                                export PATH="$JAVA_HOME/bin:$PATH"
                            fi
                            rm -rf jmeter/results/load-report jmeter/results/stress-report jmeter/results/spike-report
                            rm -f jmeter/results/load-results.jtl jmeter/results/stress-results.jtl jmeter/results/spike-results.jtl
                            mkdir -p jmeter/results reports/logs

                            echo "=== Executing PERF-001: Load Test (Static Firebase Hosting Assets) ==="
                            "${JMETER_BIN}" -n -t jmeter/FixMyFlat_LoadTest.jmx \
                                -j reports/logs/jmeter.log \
                                -Jload_threads="${LOAD_THREADS}" -Jload_duration="${LOAD_DURATION}" \
                                -l jmeter/results/load-results.jtl \
                                -e -o jmeter/results/load-report

                            echo "=== Executing PERF-002: Stress Test ==="
                            "${JMETER_BIN}" -n -t jmeter/FixMyFlat_StressTest.jmx \
                                -j reports/logs/jmeter.log \
                                -l jmeter/results/stress-results.jtl \
                                -e -o jmeter/results/stress-report

                            echo "=== Executing PERF-003: Spike Test ==="
                            "${JMETER_BIN}" -n -t jmeter/FixMyFlat_SpikeTest.jmx \
                                -j reports/logs/jmeter.log \
                                -l jmeter/results/spike-results.jtl \
                                -e -o jmeter/results/spike-report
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
        failure {
            archiveArtifacts artifacts: 'reports/screenshots/**/*,cypress-automation/cypress/screenshots/**/*,reports/logs/**/*', allowEmptyArchive: true
        }
    }
}
