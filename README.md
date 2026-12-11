# FixMyFlat — Comprehensive Software Testing, Automation & Performance Testing Framework

## 1. Project Introduction
**FixMyFlat-Software-Testing** is an end-to-end Software Testing, Test Automation, Performance Testing, Security Rules Verification, and CI/CD project built for the **FixMyFlat** apartment maintenance management web application (`https://fixmyflat-76a9a.web.app/`). It is designed with clean Page Object Model architecture, reproducible test scripts, and comprehensive QA reporting for academic evaluation.

## 2. Project Objectives
- Validate all 6 critical functional, validation, Firebase Authentication, and Cloud Firestore persistence workflows across **Resident**, **Facility Manager**, and **Technician** roles using **Selenium WebDriver + TestNG + Page Object Model (POM)**.
- Verify form validation and Spark-plan attachment restriction behavior using **Cypress** (`CYP-001`).
- Verify role-based **Cloud Firestore Security Rules** (`firestore.rules`) using `@firebase/rules-unit-testing` against the Firebase Firestore Emulator.
- Evaluate **Firebase Hosting static HTTP asset delivery** under Load, Stress, and Spike traffic profiles using **Apache JMeter**.
- Deliver complete QA artifacts: **Extent Reports**, **Log4j2 logs**, **failure screenshots**, **Defect Report**, **Requirement Traceability Matrix (RTM)**, **Test Case Documentation**, and an 8-stage declarative **Jenkinsfile**.

## 3. Application Overview & Security Testing Scope
FixMyFlat simulates apartment maintenance operations across **Resident**, **Facility Manager**, and **Technician** roles on Firebase Authentication and Cloud Firestore (`requests`, `technicians`, `notifications`, `users` collections):
- **Role-Based Access & Custom Claims:** Public registration creates **Resident** accounts only; elevated **Facility Manager**, **Technician**, and **Managing Committee** accounts use server-side Firebase Authentication Custom Claims (`request.auth.token.role`) enforced in `firestore.rules`.
- **Firebase Spark Plan Scope:** Cloud Storage uploads are disabled (`noCloudPhoto` rule rejects Base64 or cloud photo fields on requests), and maintenance workflows operate without image attachments.

## 4. Live Application URL & Repositories
- **Primary AUT URL:** https://fixmyflat-76a9a.web.app/
- **Application Source Repository:** https://github.com/Vrutti88/fixmyflat-software.git
- **Testing Framework Repository:** https://github.com/Vrutti88/Software-Testing-Project.git

## 5. Technology Stack
| Category | Tools & Versions |
|---|---|
| **Selenium Automation** | Java 21 (`OpenJDK 21.0.13.1`), Selenium WebDriver `4.38.0`, TestNG `7.11.0`, Maven `3.10.1`, POM |
| **Cypress Automation** | Node.js `v24.10.0`, npm `11.6.0`, Cypress `14.5.4`, Mocha JUnit Reporter `2.2.1` |
| **Security Testing** | `@firebase/rules-unit-testing`, Firebase Firestore Emulator, `node --test` |
| **Performance Testing** | Apache JMeter `5.6.3` (non-GUI CLI + HTML Dashboard) |
| **Reporting & Logging** | Extent Reports `5.1.2`, Log4j2 `2.25.2`, PNG Screenshots |
| **CI/CD** | Jenkins Declarative Pipeline (`Jenkinsfile`, 8 stages — implemented, execution pending verification) |
| **Documentation** | Microsoft Excel (`.xlsx`), Markdown (`.md`), PDF (`.pdf`) |

## 6. Project Architecture
```text
FixMyFlat-Software-Testing/
├── selenium-automation/
│   ├── src/test/java/
│   │   ├── base/BaseTest.java
│   │   ├── pages/{BasePage,LoginPage,ResidentDashboardPage,MaintenanceRequestPage,ManagerDashboardPage,TechnicianDashboardPage}.java
│   │   ├── tests/FixMyFlatTest.java
│   │   └── utilities/{DriverFactory,ExtentManager,ScreenshotUtility,LoggerUtility}.java
│   ├── src/test/resources/{testng.xml,log4j2.xml}
│   ├── test-credentials.example.properties
│   └── pom.xml
├── cypress-automation/
│   ├── cypress/e2e/maintenance-request.cy.js   (CYP-001)
│   ├── cypress/fixtures/validationMessages.json
│   ├── cypress/support/{commands,e2e}.js
│   ├── cypress.config.js
│   └── package.json
├── jmeter/
│   ├── FixMyFlat_LoadTest.jmx
│   ├── FixMyFlat_StressTest.jmx
│   ├── FixMyFlat_SpikeTest.jmx
│   └── results/
├── documentation/
│   ├── Defect_Report.xlsx
│   ├── Traceability_Matrix.xlsx
│   ├── Test_Case_Documentation.xlsx
│   ├── Test_Execution_Summary.md
│   ├── Performance_Test_Report.md
│   ├── FixMyFlat_Software_Testing_Documentation.pdf
│   └── evidence/BUG-001_toast_click_intercepted.png
├── reports/
│   ├── extent-reports/FixMyFlat_ExtentReport.html
│   ├── screenshots/
│   ├── logs/fixmyflat-automation.log
│   ├── cypress-reports/
│   └── jmeter-reports/
├── FRESH_TEST_EXECUTION_AND_VERIFICATION_REPORT.md
├── Jenkinsfile
└── README.md
```

## 7. Selenium Test Scenarios (`SEL-001` – `SEL-006`)
Latest verified execution (`testng-results.xml` & `FixMyFlat_ExtentReport.html`): **6 Passed, 0 Failed, 0 Skipped** (`118.842 s`):
1. **`SEL-001` – Verify User Login:** Registers Resident via Firebase Auth, signs out, signs back in with Email/Password, and verifies Resident dashboard & confirmation toast (**PASS**, `14.656 s`).
2. **`SEL-002` – Verify Resident Role Selection:** Confirms Create Account locks signup to Resident, elevated role cards are blocked, and Resident dashboard hides Manager/Technician views (**PASS**, `3.388 s`).
3. **`SEL-003` – Verify Empty Maintenance Request Submission:** Confirms Spark photo restriction (`#file-photo-input` disabled), clears mandatory fields, submits, verifies all 4 inline errors + toast, and confirms request count stays unchanged (**PASS**, `6.663 s`).
4. **`SEL-004` – Verify Maintenance Request Creation:** Creates a unique Plumbing request without photo, verifies `#FMF-XXXX`, refreshes the browser, and confirms Cloud Firestore persistence (**PASS**, `9.354 s`).
5. **`SEL-005` – Verify Manager Technician Assignment:** Creates request as Resident, logs in as provisioned Manager (`manager@greenwoodpalms.org`), assigns Rahul Verma (`TECH-1`), and verifies `Assigned` status (**PASS**, `20.474 s`).
6. **`SEL-006` – Verify Technician Status Update:** Creates & assigns request as Manager, logs in as provisioned Technician (`rahul.verma@greenwoodpalms.org`), updates status `Assigned` → `Accepted` → `In Progress` → `Completed`, refreshes, and confirms Cloud Firestore persistence (**PASS**, `32.707 s`).

## 8. Cypress E2E Scenario (`CYP-001`)
- **`CYP-001` – Verify Empty Maintenance Request Submission (`cypress/e2e/maintenance-request.cy.js`):** Uses `beforeEach()`, `cy.visit()`, `cy.get()`, `cy.contains()`, `cy.click()`, and `cy.should()` to register a Resident via Firebase Auth, verify `#file-photo-input` is disabled with Spark photo notice, clear mandatory fields, submit, verify all 4 inline validation messages + toast, and confirm total request count remains unchanged (**PASS** — `1/1` passed in `31.722 s`, `cypress-junit-cd01d7018a68502169c441292556ca91.xml`).

## 9. JMeter Performance Scenarios (`PERF-001` – `PERF-003`)
All three plans evaluate **Firebase Hosting static HTTP asset delivery** (15 static HTML/CSS/JS files from `https://fixmyflat-76a9a.web.app/`). They do **not** measure Cloud Firestore read/write throughput or Firebase Authentication API latency.

| Scenario | Profile | Samples | Avg (ms) | Median (ms) | Min / Max (ms) | Throughput | Error % |
|---|---|---:|---:|---:|---:|---:|---:|
| **`PERF-001` Load** | 10 users, 10s ramp, 60s | 1,048 | 24.33 | 13 | 5 / 405 | 17.626 req/s | 0.00% |
| **`PERF-002` Stress** | 10 → 25 → 50 → 100 users | 4,402 | 33.79 | 17 | 4 / 348 | 73.828 req/s | 0.00% |
| **`PERF-003` Spike** | 5 → 60 (2s ramp) → 5 users | 2,718 | 43.24 | 27 | 4 / 320 | 60.898 req/s | 0.00% |

## 10. Jenkins Pipeline (`Jenkinsfile`)
Declarative 8-stage pipeline (`Stage 1: Checkout`, `Stage 2: Environment Setup`, `Stage 3: Selenium Build`, `Stage 4: Selenium Automation`, `Stage 5: Cypress Automation`, `Stage 6: JMeter Performance Testing`, `Stage 7: Publish Reports and Artifacts`, `Stage 8: Final Build Status`) with portable Linux/macOS tool discovery, configurable `RUN_JMETER` boolean toggle, optional masked `USE_STAFF_CREDENTIALS` (`fmf-manager-creds`, `fmf-tech-creds`), JUnit `TEST-*.xml` & Cypress XML reporting, and report archiving.
- **Status:** **Implemented – Execution Pending Verification** (no executed Jenkins build log is archived in the repository).

## 11. Execution Commands
### Selenium (TestNG + POM)
```bash
cd selenium-automation
# Copy test-credentials.example.properties -> test-credentials.properties once to run SEL-005 & SEL-006 locally
mvn clean test
# Headless mode: mvn clean test -Dheadless=true
```

### Cypress
```bash
cd cypress-automation
npm install
npm run cy:run:headless
# Interactive UI: npm run cy:open | Visible Chrome: npm test
```

### JMeter (Non-GUI with HTML Dashboards)
```bash
jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -j reports/logs/jmeter.log -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -j reports/logs/jmeter.log -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -j reports/logs/jmeter.log -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
```

### Firestore Security Rules Unit Tests (in `FixMyFlat-Software/tests/security`)
```bash
cd ../FixMyFlat-Software/tests/security
npm install
npm test
```

## 12. Final Test Execution Summary
- **Selenium:** **6 Passed, 0 Failed, 0 Skipped** (`118.842 s`, `testng-results.xml`, `FixMyFlat_ExtentReport.html`)
- **Cypress:** **1 Passed, 0 Failed, 0 Skipped** (`31.722 s`, `CYP-001`)
- **JMeter:** **3 Passed (`PERF-001`–`PERF-003`)** (`0.00%` errors; `1,048` / `4,402` / `2,718` HTTP samples measuring static Firebase Hosting delivery only)
- **Firestore Security Rules:** **6 / 6 Passed** (`FixMyFlat-Software/tests/security/firestore.rules.test.mjs`)
- **Jenkins:** **Implemented – Execution Pending Verification** (`Jenkinsfile` complete across 8 stages; controller run pending)
- **Defect Tracked:** **`BUG-001`** Open (toast overlap on top-right header CTA, evidenced in `documentation/evidence/BUG-001_toast_click_intercepted.png`)
