# FixMyFlat — Comprehensive Software Testing, Automation & Performance Testing Framework

## 1. Project Introduction
**FixMyFlat-Software-Testing** is an end-to-end Software Testing, Test Automation, Performance Testing, and CI/CD project built for the **FixMyFlat** apartment maintenance management web application. It is designed with clean architecture, beginner-friendly Java and JavaScript code, and industry-standard reporting for B.Tech Computer Science academic evaluation.

## 2. Project Objectives
- Validate core functional workflows across **Resident**, **Facility Manager**, and **Technician** roles using **Selenium WebDriver + TestNG + Page Object Model (POM)**.
- Verify client-side form validation using **Cypress**.
- Evaluate static HTTP asset delivery under Load, Stress, and Spike traffic profiles using **Apache JMeter**.
- Produce professional QA artifacts: **Extent Reports**, **Log4j2 logs**, **failure screenshots**, **Defect Report**, **Requirement Traceability Matrix (RTM)**, **Test Case Documentation**, and a declarative **Jenkinsfile**.

## 3. Application Overview
FixMyFlat simulates apartment maintenance operations for **Greenwood Palms Residential Estate (3,600 flats)**:
- **Resident** raises maintenance requests (`Plumbing`, `Electrical`, `Lifts`, `Housekeeping`), tracks status timelines, and rates closed jobs.
- **Facility Manager** filters requests, assigns available technicians, handles SLA escalations, and closes completed jobs.
- **Technician** views assigned work orders and transitions statuses through `Assigned` → `Accepted` → `In Progress` → `Completed`.
- **Client-Side State:** Data is stored in browser `localStorage` (`fixmyflat_requests_v1`, `fixmyflat_techs_v1`, `fixmyflat_notifs_v1`, `fixmyflat_user_v1`).

## 4. Live Vercel URL
- **Primary AUT URL:** https://fixmyflat-software.vercel.app/

## 5. GitHub Repositories
- **Application Under Test (AUT):** https://github.com/Vrutti88/fixmyflat-software.git
- **Testing Framework Repository:** https://github.com/Vrutti88/Software-Testing-Project.git

## 6. Technology Stack
| Category | Tools & Versions |
|---|---|
| **Selenium Automation** | Java 21 (`OpenJDK 21.0.13.1`), Selenium WebDriver `4.38.0`, TestNG `7.11.0`, Maven `3.10.1`, POM |
| **Cypress Automation** | Node.js `v24.10.0`, npm `11.6.0`, Cypress `^14.3.0`, JavaScript |
| **Performance Testing** | Apache JMeter (`5.6.3` compatible `.jmx` plans) |
| **Reporting & Logging** | Extent Reports `5.1.2`, Log4j2 `2.25.2`, Selenium PNG Screenshots, JMeter HTML Dashboard |
| **CI/CD** | Jenkins Declarative Pipeline (`Jenkinsfile`, Jenkins LTS `2.580.2`) |
| **Documentation** | Microsoft Excel (`.xlsx` via `openpyxl`), Markdown (`.md`) |

## 7. Project Architecture
```text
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
│   ├── extent-reports/FixMyFlat_ExtentReport.html
│   ├── screenshots/
│   ├── logs/fixmyflat-automation.log
│   ├── cypress-reports/
│   └── jmeter-reports/
├── Jenkinsfile
└── README.md
```

## 8. Selenium Page Object Model (POM) Explanation
- **`BasePage.java`**: Centralizes explicit `WebDriverWait` helpers, safe clicks/typing, toast dismissal handling, and demo role-switch/logout actions.
- **`LoginPage.java`**: Handles opening the URL, verifying the demo role-selection screen, selecting a role (`resident`, `manager`, `technician`), submitting login, and validating the logged-in user card.
- **`ResidentDashboardPage.java`**: Verifies Resident dashboard KPIs, Resident sidebar links, absence of Manager/Technician elements, and active request cards.
- **`MaintenanceRequestPage.java`**: Fills or clears mandatory fields (`#req-category`, `#req-title`, `#req-location`, `#req-desc`), checks inline error alerts, submits forms, and captures the generated `#FMF-XXXX` ID.
- **`ManagerDashboardPage.java`**: Navigates to Request Management, searches by Request ID, opens the Technician assignment modal, selects a Technician (`TECH-1`), and verifies row status updates.
- **`TechnicianDashboardPage.java`**: Opens assigned job details and steps through supported transitions (`Assigned` → `Accepted` → `In Progress` → `Completed`).

## 9. Six Selenium Test Scenarios
1. **`SEL-001` – Verify User Login:** Logs in via the demo role-selection form and verifies Resident dashboard access.
2. **`SEL-002` – Verify Resident Role Selection:** Verifies Resident navigation links and ensures Manager/Technician views are not exposed.
3. **`SEL-003` – Verify Empty Maintenance Request Submission:** Clears all mandatory fields (including pre-filled `#req-location`), submits, verifies all 4 inline errors + toast, and confirms request count stays unchanged.
4. **`SEL-004` – Verify Maintenance Request Creation:** Creates a unique Plumbing request, verifies `FMF-XXXX` ID and card display, refreshes the browser, and confirms `localStorage` persistence.
5. **`SEL-005` – Verify Manager Technician Assignment:** Creates a request as Resident, signs in as Manager, assigns Rahul Verma (`TECH-1`), and verifies `Assigned` status.
6. **`SEL-006` – Verify Technician Status Update:** Prepares an assigned request, signs in as Technician, updates status `Assigned` → `Accepted` → `In Progress` → `Completed`, refreshes, and confirms persistence.

## 10. Cypress Automation Scenario
- **`CYP-001` (`cypress/e2e/maintenance-request.cy.js`)**: Uses `beforeEach()`, `cy.visit()`, `cy.get()`, `cy.contains()`, `cy.click()`, and `cy.should()` to log in as Resident, open the Maintenance Request form, leave mandatory fields empty, submit, verify all inline validation messages + toast, and confirm no request is created. Failure screenshots are enabled in `cypress.config.js`.

## 11. Three JMeter Performance Scenarios
All three plans target the 13 actual static HTML/CSS/JS assets served from `https://fixmyflat-software.vercel.app/` (no backend API exists):
1. **`PERF-001` (`FixMyFlat_LoadTest.jmx`)**: 10 virtual users, 10s ramp-up, 60s duration.
2. **`PERF-002` (`FixMyFlat_StressTest.jmx`)**: Stepped sequential concurrency across 10 → 25 → 50 → 100 virtual users.
3. **`PERF-003` (`FixMyFlat_SpikeTest.jmx`)**: 5 baseline users → sharp 60-user spike (2s ramp-up) → 5 recovery users.

## 12. Extent Reports
`ExtentManager.java` configures `ExtentSparkReporter` (Extent Reports 5.1.2) to output `reports/extent-reports/FixMyFlat_ExtentReport.html` with PASS/FAIL/SKIP counts, descriptions, timestamps, step logs, environment metadata, and embedded failure screenshots.

## 13. Screenshot Implementation
- **Selenium:** `ScreenshotUtility.java` captures PNG screenshots on test failure (`<testName>_<timestamp>.png`) inside `reports/screenshots/` without masking original exceptions, and attaches them to Extent Reports.
- **Cypress:** `screenshotOnRunFailure: true` in `cypress.config.js` saves failure screenshots inside `cypress-automation/cypress/screenshots/`.

## 14. Logging Implementation
`log4j2.xml` + `LoggerUtility.java` log browser initialization, navigation, login, role selection, form submission, technician assignment, status updates, and errors to both console and `reports/logs/fixmyflat-automation.log`.

## 15. Defect Report
`documentation/Defect_Report.xlsx` documents **1 genuine defect (`BUG-001`)** observed during live Selenium testing (toast notification overlapping top-right CTA buttons for ~3.4s, with screenshot evidence `documentation/evidence/BUG-001_toast_click_intercepted.png`) and separates architectural limitations (`LIM-001`) and local environment issues (`ENV-001`, `ENV-002`) onto a dedicated sheet.

## 16. Traceability Matrix & Test Case Documentation
- `documentation/Traceability_Matrix.xlsx`: Maps `REQ-01`–`REQ-10` to `SEL-001`–`SEL-006`, `CYP-001`, and `PERF-001`–`PERF-003` with actual execution statuses.
- `documentation/Test_Case_Documentation.xlsx`: Complete step-by-step documentation for all 10 test cases.

## 17. Jenkins Pipeline (`Jenkinsfile`)
Declarative 8-stage Jenkinsfile (`Checkout`, `Environment Setup`, `Selenium Build`, `Selenium Automation`, `Cypress Automation`, `JMeter Performance Testing`, `Publish Reports and Artifacts`, `Final Build Status`).
- **Required Jenkins Plugins:** `Pipeline`, `Git`, `JUnit` (built-in / standard), `Timestamper` (optional if `timestamps()` option is used).
- Ensures any suite failure marks the overall build as `FAILURE` while still archiving all reports and artifacts via `post { always { archiveArtifacts ... } }`.
- Includes macOS Homebrew `openjdk@21` fallback and `unset ELECTRON_RUN_AS_NODE` in Stage 5 for reliable Cypress execution.

## 18. Installation Instructions
1. Install **Java 21**, **Maven 3.8+**, **Node.js 20+**, **Google Chrome**, and **Apache JMeter 5.6.3**.
2. On macOS with Homebrew OpenJDK 21:
   ```bash
   export JAVA_HOME=/opt/homebrew/opt/openjdk@21
   export PATH="$JAVA_HOME/bin:$PATH"
   ```

## 19. Execution Commands
### Selenium
```bash
cd selenium-automation
mvn clean test
```
*(Runs with a visible Chrome browser window by default so you can watch the test steps live. Use `mvn clean test -Dheadless=true` for headless CI execution.)*

### Cypress
```bash
cd cypress-automation
npm install
npm test
```
*(Runs visibly in Chrome via `--headed --browser chrome`. Use `npm run cy:open` for the interactive Cypress Test Runner UI, or `npm run cy:run:headless` / `npx cypress run` for headless execution.)*

### JMeter (Non-GUI with HTML Dashboards)
```bash
jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
```

## 20. Report Locations
- **Extent Report:** `reports/extent-reports/FixMyFlat_ExtentReport.html`
- **Selenium Logs:** `reports/logs/fixmyflat-automation.log`
- **Selenium Failure Screenshots:** `reports/screenshots/` (plus `documentation/evidence/BUG-001_toast_click_intercepted.png`)
- **Cypress Results & Screenshots:** `reports/cypress-reports/` and `cypress-automation/cypress/screenshots/`
- **JMeter Results & HTML Dashboards:** `jmeter/results/` and `reports/jmeter-reports/`
- **Excel & Markdown QA Docs:** `documentation/`

## 21. Known Limitations
1. **Client-Side `localStorage` Only:** Data does not synchronize across independent browser sessions; multi-role workflows (`SEL-005`, `SEL-006`) prepare and transition data within an isolated Chrome session.
2. **Static Hosting Performance Scope:** JMeter tests evaluate Vercel static HTTP asset delivery rather than backend API or database concurrency.
3. **Jenkins Execution Status:** `jenkins-lts` (`2.580.2`) is installed locally, while `~/.jenkins` is not yet initialized as a configured controller, so the `Jenkinsfile` was verified structurally but not triggered inside a Jenkins server job.

## 22. Final Test Execution Summary
- **Selenium:** **6 / 6 Passed** (`0` Failed, `0` Skipped) against `https://fixmyflat-software.vercel.app/` (`SEL-001` to `SEL-006`, `45.85 s`).
- **Cypress:** **1 / 1 Passed** (`0` Failed, `0` Skipped) against `https://fixmyflat-software.vercel.app/` (`CYP-001`, `5 s`).
- **JMeter:** **3 / 3 Passed** (`PERF-001`: 921 samples / 94.90 ms avg / 0% err; `PERF-002`: 4,030 samples / 77.05 ms avg / 0% err; `PERF-003`: 2,627 samples / 53.71 ms avg / 0% err).
- **Defects Found:** `1` (`BUG-001` – Toast notification overlaps top-right CTA buttons).
