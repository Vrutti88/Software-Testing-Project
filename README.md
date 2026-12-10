# FixMyFlat — Comprehensive Software Testing, Automation & Performance Testing Framework

## 1. Project Introduction
**FixMyFlat-Software-Testing** is an end-to-end Software Testing, Test Automation, Performance Testing, Security Verification, and CI/CD project built for the **FixMyFlat** apartment maintenance management web application. It is designed with clean architecture, beginner-friendly Java and JavaScript code, and industry-standard reporting for B.Tech Computer Science academic evaluation.

## 2. Project Objectives
- Validate core functional workflows, Firebase Authentication, Spark plan photo-upload restrictions, and Cloud Firestore persistence using **Selenium WebDriver + TestNG + Page Object Model (POM)**.
- Verify negative validation, authentication error handling, role-escalation blocks, and end-to-end workflows using **Cypress**.
- Verify role-based **Firestore Security Rules** (`firestore.rules`) against the Firebase Local Emulator (`@firebase/rules-unit-testing`).
- Evaluate **Firebase Hosting static HTTP asset delivery** under Load, Stress, and Spike traffic profiles using **Apache JMeter**.
- Produce complete QA artifacts: **Extent Reports**, **Log4j2 logs**, **failure screenshots**, **Defect Report**, **Requirement Traceability Matrix (RTM)**, **Test Case Documentation**, and a declarative **Jenkinsfile**.

## 3. Application Overview & Firebase Spark Architecture
FixMyFlat simulates apartment maintenance operations for **Greenwood Palms Residential Estate (3,600 flats)** deployed at `https://fixmyflat-76a9a.web.app/`:
- **Resident:** Registers/signs in with Email & Password, raises maintenance requests (`Plumbing`, `Electrical`, `Lifts`, `Housekeeping`), tracks timelines persisted in Cloud Firestore, and rates closed jobs.
- **Facility Manager:** Views all estate requests, filters/searches, assigns available technicians, handles escalations, and closes completed jobs.
- **Technician:** Views assigned work orders and steps statuses through `Assigned` → `Accepted` → `In Progress` → `Completed`.
- **Security & Spark Plan Design:**
  - Public browser Create Account is strictly locked to the `Resident` role (`[data-testid="signup-role-policy"]`); elevated `Manager`, `Technician`, and `Committee` accounts require trusted Firebase Auth Custom Claims (`role`) provisioned via `FixMyFlat-Software/scripts/provision-role.js` (`firebase-admin`).
  - Operating strictly on the **Firebase Spark (Free) Plan**, Firebase Storage is not provisioned and Base64 images are blocked from Firestore (`noCloudPhoto` rule); the UI disables persistent photo uploading with a friendly informational notice.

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
| **CI/CD** | Jenkins Declarative Pipeline (`Jenkinsfile`, portable Linux/macOS support) |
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
│   └── pom.xml
├── cypress-automation/
│   ├── cypress/e2e/maintenance-request.cy.js   (CYP-001 to CYP-008)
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
├── Jenkinsfile
└── README.md
```

## 7. Selenium Test Scenarios (`SEL-001` – `SEL-006`)
1. **`SEL-001` – Verify User Login:** Registers a Resident account via Firebase Authentication, signs out, signs back in with Email/Password, and verifies the confirmation toast & Resident dashboard (**PASS**).
2. **`SEL-002` – Verify Resident Role Selection:** Confirms Create Account locks public registration to Resident, Manager/Technician/Committee radios are blocked, and Resident dashboard hides elevated views (**PASS**).
3. **`SEL-003` – Verify Empty Maintenance Request Submission:** Confirms Spark photo restriction (`#file-photo-input` disabled + notice), submits with mandatory fields cleared, verifies all 4 inline errors + toast, and confirms request count stays unchanged (**PASS**).
4. **`SEL-004` – Verify Maintenance Request Creation:** Creates a unique Plumbing request without photo, verifies `#FMF-XXXX`, refreshes the browser, and confirms Cloud Firestore persistence (**PASS**).
5. **`SEL-005` – Verify Manager Technician Assignment:** Uses `FMF_MANAGER_EMAIL` / `FMF_MANAGER_PASSWORD` (provisioned via `scripts/provision-role.js`) to assign a technician; cleanly marks **SKIP** when unprovisioned.
6. **`SEL-006` – Verify Technician Status Update:** Uses `FMF_MANAGER_*` & `FMF_TECH_*` to step `Assigned -> Accepted -> In Progress -> Completed` and verify persistence; cleanly marks **SKIP** when unprovisioned.

## 8. Cypress E2E Scenarios (`CYP-001` – `CYP-008`)
- **`CYP-001`:** Empty Maintenance Request Validation & Spark Photo Restriction (**PASS**)
- **`CYP-002`:** Successful Resident Registration and Email/Password Login (**PASS**)
- **`CYP-003`:** Successful Maintenance Request Creation without Photo (**PASS**)
- **`CYP-004`:** Maintenance Request Persistence in Cloud Firestore After Refresh (**PASS**)
- **`CYP-005`:** Unauthorized Resident Access & Role Escalation Restrictions (**PASS**)
- **`CYP-006`:** Manager Technician Assignment (**SKIP / Pending** without `CYPRESS_FMF_MANAGER_*`)
- **`CYP-007`:** Technician Status Update (**SKIP / Pending** without `CYPRESS_FMF_MANAGER_*` & `CYPRESS_FMF_TECH_*`)
- **`CYP-008`:** Firebase Authentication & Cloud Error Handling (**PASS**)

## 9. JMeter Performance Scenarios (`PERF-001` – `PERF-003`)
All three plans evaluate **Firebase Hosting static HTTP resource delivery** (15 static HTML/CSS/JS files from `https://fixmyflat-76a9a.web.app/`):
1. **`PERF-001` (Load):** 10 users, 60s → `729` HTTP samples, `250.4 ms` avg, `12.36 req/s`, `0.00%` errors (**PASS**).
2. **`PERF-002` (Stress):** 10 → 25 → 50 → 100 users → `3,411` HTTP samples, `182.8 ms` avg, `49.55 req/s`, `0.00%` errors (**PASS**).
3. **`PERF-003` (Spike):** 5 → 60 → 5 users → `2,679` HTTP samples, `46.65 ms` avg, `60.62 req/s`, `0.00%` errors (**PASS**).

## 10. Execution Commands
### Firestore Security Rules Unit Tests (inside `FixMyFlat-Software/tests/security`)
```bash
cd ../FixMyFlat-Software/tests/security
npm install
npm test
```

### Selenium (TestNG + POM)
```bash
cd selenium-automation
mvn clean test -Dheadless=true
# Optional elevated staff tests after provisioning custom claims:
# FMF_MANAGER_EMAIL=... FMF_MANAGER_PASSWORD=... FMF_TECH_EMAIL=... FMF_TECH_PASSWORD=... mvn clean test -Dheadless=true
```

### Cypress
```bash
cd cypress-automation
npm install
npm run cy:run:headless
# Interactive UI: npm run cy:open | Visible slow-motion Chrome: npm test
```

### JMeter (Non-GUI with HTML Dashboards)
```bash
jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -j reports/logs/jmeter.log -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -j reports/logs/jmeter.log -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -j reports/logs/jmeter.log -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
```

## 11. Known Limitations & Execution Summary
- **Spark Plan Photo Restriction (`LIM-001`):** Firebase Storage is excluded on the free Spark plan; persistent cloud photo uploads are disabled with a user-friendly notice.
- **Admin Custom-Claim Provisioning (`LIM-002`):** Browser self-registration cannot assign Manager/Technician/Committee roles; elevated E2E scenarios require Admin SDK-provisioned credentials (`scripts/provision-role.js`) and skip cleanly otherwise.
- **JMeter Static Scope (`LIM-003`):** HTTP samplers benchmark Firebase Hosting static files only, not Cloud Firestore or Firebase Auth RPCs.
- **Latest Execution Summary:** Firestore Security Rules **6/6 Passed**, Selenium **4 Passed / 2 Skipped / 0 Failed** (`37.973 s`), Cypress **6 Passed / 2 Pending / 0 Failed** (`56.652 s`), JMeter **3/3 Passed** (`0.00%` errors), Jenkins **Implemented – Execution Pending**, Genuine UI Defect **`BUG-001`** Open with evidence screenshot.
