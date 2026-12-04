# FixMyFlat — Comprehensive Software Testing, Automation & Performance Framework

## 1. Project Introduction
This repository contains a complete, beginner-friendly **Software Testing, Test Automation, Performance Testing, and CI/CD Pipeline** project for **FixMyFlat**, an apartment maintenance management web application. It is organized with clean separation between Selenium (Java + TestNG + POM), Cypress (JavaScript), Apache JMeter, QA documentation (Excel & Markdown), and Jenkins CI/CD.

## 2. Project Objectives
- Validate the end-to-end user workflows of FixMyFlat across **Resident**, **Facility Manager**, and **Technician** roles against the live Vercel deployment.
- Implement a maintainable **Page Object Model (POM)** Selenium framework integrated with **Extent Reports**, **Log4j2 logging**, and automated **failure screenshots**.
- Implement negative form validation testing in **Cypress**.
- Design conservative, accurate **Load**, **Stress**, and **Spike** test plans in **Apache JMeter** targeting static Vercel HTTP resources.
- Produce formal QA deliverables (**Defect Report**, **Requirement Traceability Matrix**, **Test Case Documentation**) and a declarative **Jenkinsfile** for continuous execution.

## 3. Application Overview
**FixMyFlat** models maintenance request management for Greenwood Palms Residential Estate (3,600 apartments):
- **Resident:** Logs in via demo role selection, creates maintenance requests (`Plumbing`, `Electrical`, `Lifts`, `Housekeeping`), tracks 6-stage status timelines, and views notifications.
- **Facility Manager:** Reviews incoming requests in a searchable/filterable table and assigns Technicians (`TECH-1` through `TECH-5`).
- **Technician:** Views assigned jobs, opens request details, and updates statuses (`Assigned` → `Accepted` → `In Progress` → `Completed`).
- **Persistence:** Client-side `localStorage` using four keys: `fixmyflat_requests_v1`, `fixmyflat_notifs_v1`, `fixmyflat_user_v1`, and `fixmyflat_techs_v1`.

## 4. Live Vercel URL
- **Primary AUT URL:** https://fixmyflat-software.vercel.app/

## 5. GitHub Repositories
- **Application Under Test (FixMyFlat):** https://github.com/Vrutti88/fixmyflat-software.git
- **Software Testing Project Repository:** https://github.com/Vrutti88/Software-Testing-Project.git

## 6. Technology Stack
| Category | Tools & Versions |
|---|---|
| **UI Automation (POM)** | Java 21 (`21.0.13.1`), Selenium WebDriver `4.38.0`, TestNG `7.11.0`, Maven `3.10.1` |
| **E2E Validation** | Cypress (`^14.3.0`), JavaScript (Node.js `v24.10.0`, npm `11.6.0`) |
| **Performance Testing** | Apache JMeter `5.6.3` |
| **Reporting & Logging** | Extent Reports `5.1.2`, Apache Log4j2 `2.25.2`, JMeter HTML Dashboard |
| **CI/CD** | Jenkins LTS (`2.580.2`), Declarative `Jenkinsfile` |
| **QA Documentation** | Microsoft Excel (`.xlsx`), Markdown (`.md`) |

## 7. Project Architecture
```
FixMyFlat-Software-Testing/
├── selenium-automation/
│   ├── src/test/java/
│   │   ├── base/BaseTest.java
│   │   ├── pages/
│   │   │   ├── BasePage.java
│   │   │   ├── LoginPage.java
│   │   │   ├── ResidentDashboardPage.java
│   │   │   ├── MaintenanceRequestPage.java
│   │   │   ├── ManagerDashboardPage.java
│   │   │   └── TechnicianDashboardPage.java
│   │   ├── tests/FixMyFlatTest.java
│   │   └── utilities/
│   │       ├── DriverFactory.java
│   │       ├── ExtentManager.java
│   │       ├── ScreenshotUtility.java
│   │       └── LoggerUtility.java
│   ├── src/test/resources/
│   │   ├── testng.xml
│   │   └── log4j2.xml
│   └── pom.xml
├── cypress-automation/
│   ├── cypress/
│   │   ├── e2e/maintenance-request.cy.js
│   │   ├── fixtures/validationMessages.json
│   │   └── support/{commands.js,e2e.js}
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
│   └── evidence/BUG-001_toast_click_intercepted.png
├── reports/
│   ├── extent-reports/
│   ├── screenshots/
│   ├── logs/
│   ├── cypress-reports/
│   └── jmeter-reports/
├── Jenkinsfile
└── README.md
```

## 8. Selenium Page Object Model (POM) Explanation
The Selenium suite strictly separates **test logic** (`FixMyFlatTest.java`) from **UI locators and browser actions** (`pages/*.java`) and **driver/reporting plumbing** (`base/BaseTest.java`, `utilities/*.java`):
- **`BasePage.java`:** Provides explicit `WebDriverWait` helpers (avoiding `Thread.sleep()`), toast dismissal wait, role switching, and logout.
- **`LoginPage.java`:** Handles the demo role-selection form, contact pre-fill verification, and login submission.
- **`ResidentDashboardPage.java`:** Verifies Resident dashboard, navigation links, role isolation, and request cards.
- **`MaintenanceRequestPage.java`:** Handles valid submission, empty submission validation errors, and `#FMF-XXXX` ID extraction.
- **`ManagerDashboardPage.java`:** Searches requests, opens the assignment modal, selects Technicians (`TECH-1`..`TECH-5`), and verifies assignment.
- **`TechnicianDashboardPage.java`:** Opens assigned requests and transitions through supported states (`Assigned` → `Accepted` → `In Progress` → `Completed`).

## 9. Six Selenium Scenarios
1. **SEL-001:** Verify User Login using the demo role-selection screen (**PASS**).
2. **SEL-002:** Verify Resident Role Selection opens Resident dashboard and hides Manager/Technician content (**PASS**).
3. **SEL-003:** Verify Empty Maintenance Request Submission displays 4 inline validation messages and creates no request (**PASS**).
4. **SEL-004:** Verify Maintenance Request Creation generates `#FMF-XXXX` and persists in `localStorage` across refresh (**PASS**).
5. **SEL-005:** Verify Manager Technician Assignment assigns `TECH-1` (Rahul Verma) and updates status to `Assigned` (**PASS**).
6. **SEL-006:** Verify Technician Status Update transitions `Assigned` → `Accepted` → `In Progress` → `Completed` and persists after refresh (**PASS**).

## 10. Cypress Automation Scenario
- **CYP-001 (`cypress/e2e/maintenance-request.cy.js`):** Verifies that clearing all mandatory fields on the Resident maintenance request form and clicking Submit displays validation errors for Category, Title, Location, and Description, shows the warning toast, and does not create a request.
- Configured with `baseUrl: "https://fixmyflat-software.vercel.app"` and `screenshotOnRunFailure: true`.

## 11. Three JMeter Performance Scenarios
Because FixMyFlat is hosted statically on Vercel with client-side `localStorage` (no backend API/DB), all three JMeter plans target the **13 actual HTTP static assets** (`/`, 3 CSS files, 9 JS files):
1. **PERF-001 (`FixMyFlat_LoadTest.jmx`):** 10 virtual users, 10s ramp-up, 60s duration.
2. **PERF-002 (`FixMyFlat_StressTest.jmx`):** Sequential stages of 10 → 25 → 50 → 100 virtual users.
3. **PERF-003 (`FixMyFlat_SpikeTest.jmx`):** Baseline 5 users → sudden spike 60 users (2s ramp-up) → recovery 5 users.

## 12. Extent Reports
`ExtentManager.java` generates a rich HTML summary at `reports/extent-reports/FixMyFlat_ExtentReport.html` displaying PASS/FAIL/SKIP status, timestamps, step logs, stack traces, and embedded failure screenshots.

## 13. Screenshot Implementation
- **Selenium:** `ScreenshotUtility.java` automatically captures PNG screenshots on test failure (`<testName>_<timestamp>.png`) inside `reports/screenshots/` without masking the original failure exception, and attaches them to Extent Reports.
- **Cypress:** `screenshotOnRunFailure: true` saves failure screenshots in `cypress-automation/cypress/screenshots/`.

## 14. Logging Implementation
`log4j2.xml` and `LoggerUtility.java` log browser setup, navigation, login/role selection, form interactions, assignments, status transitions, assertions, and exceptions at `INFO`/`DEBUG`/`WARN`/`ERROR` levels into `reports/logs/fixmyflat-automation.log`.

## 15. Defect Report
Stored at `documentation/Defect_Report.xlsx`:
- **BUG-001 (Medium / Open):** Top-right `.toast-item` (`pointer-events: auto` at `top: 20px; right: 20px`) overlaps and intercepts clicks on top-right header CTA buttons (`#btn-open-raise-request`, `#btn-mgr-manage-all`) for ~3.4 seconds after login/role switch. Evidence: `documentation/evidence/BUG-001_toast_click_intercepted.png`.
- Sheet 2 separates Known Limitations (`LIM-001`) and Local Environment Constraints (`ENV-001`, `ENV-002`).

## 16. Traceability Matrix
Stored at `documentation/Traceability_Matrix.xlsx`, mapping `REQ-01` through `REQ-10` to all 10 test cases (`SEL-001`..`SEL-006`, `CYP-001`, `PERF-001`..`PERF-003`) with actual execution statuses and defect links.

## 17. Jenkins Pipeline
The declarative `Jenkinsfile` automates 8 stages:
1. Checkout → 2. Environment Setup → 3. Selenium Build → 4. Selenium Automation → 5. Cypress Automation → 6. JMeter Performance Testing → 7. Publish Reports & Artifacts → 8. Final Build Status.  
Required Jenkins plugins: **Pipeline**, **Git**, **JUnit**, and **HTML Publisher** (optional for viewing Extent/JMeter HTML directly in Jenkins UI).

## 18. Installation Instructions
1. Install **Java 21** (`openjdk@21`), **Maven 3.10+**, **Node.js 20+/24+**, **Google Chrome**, and **Apache JMeter 5.6.3** (`brew install jmeter`).
2. Ensure at least **2–3 GB free disk space** before installing Cypress and JMeter.
3. For Selenium: Maven downloads dependencies automatically (`mvn clean test`).
4. For Cypress: `cd cypress-automation && npm install`.

## 19. Execution Commands
```bash
# 1. Selenium (from FixMyFlat-Software-Testing/)
cd selenium-automation
mvn clean test

# Optional: run non-headless Chrome
mvn clean test -Dheadless=false

# 2. Cypress
cd ../cypress-automation
npm install
npx cypress run

# 3. JMeter (from FixMyFlat-Software-Testing/)
jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
```

## 20. Report Locations
- **Extent Report:** `reports/extent-reports/FixMyFlat_ExtentReport.html`
- **Selenium Logs:** `reports/logs/fixmyflat-automation.log`
- **Selenium Failure Screenshots:** `reports/screenshots/`
- **Cypress Screenshots & Reports:** `cypress-automation/cypress/screenshots/`, `reports/cypress-reports/`
- **JMeter JTL & Dashboards:** `jmeter/results/` and `reports/jmeter-reports/`
- **Excel & Markdown QA Docs:** `documentation/`

## 21. Known Limitations
1. **Client-Side LocalStorage Only:** FixMyFlat has no backend API or shared database; `localStorage` is isolated per browser session, so multi-role tests (`SEL-005`, `SEL-006`) prepare data within the same browser session.
2. **Static HTTP Performance Scope:** JMeter measures Vercel static file delivery rather than backend transaction throughput.
3. **Local Disk Space Blocker:** During local evaluation, only 147–189 MiB was free on macOS, blocking local installation of Cypress `14.5.4` and Apache JMeter `5.6.3`.

## 22. Final Test Execution Summary
- **Selenium:** `6/6` Passed (`SEL-001` to `SEL-006`) against `https://fixmyflat-software.vercel.app/` after accounting for transient toast dismissal (`BUG-001`).
- **Cypress:** `1/1` Implemented (`CYP-001`), Not Executed locally (disk space blocker).
- **JMeter:** `3/3` Implemented (`PERF-001` to `PERF-003`), Not Executed locally (disk space blocker).
- **Jenkins:** Declarative `Jenkinsfile` implemented, Not Executed locally.
