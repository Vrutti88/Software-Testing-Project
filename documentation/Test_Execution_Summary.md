# FixMyFlat — Test Execution Summary

**Application Under Test (AUT):** FixMyFlat (Apartment Maintenance Management System)  
**Live Vercel URL:** https://fixmyflat-software.vercel.app/  
**Application Source Repository:** https://github.com/Vrutti88/fixmyflat-software.git  
**Test Execution Date:** 2026-12-04  
**Environment:** macOS (Apple Silicon `aarch64`), OpenJDK `21.0.13.1`, Apache Maven `3.10.1`, Google Chrome `158.0.8127.108`

---

## 1. Overall Execution Summary

| Suite / Tool | Planned Scenarios | Executed | Passed | Failed | Blocked / Not Executed | Report / Artifact Location |
|---|---:|---:|---:|---:|---:|---|
| **Selenium WebDriver + TestNG (POM)** | 6 (`SEL-001` to `SEL-006`) | 6 | 6 | 0 | 0 | `reports/extent-reports/FixMyFlat_ExtentReport.html` |
| **Cypress (JavaScript)** | 1 (`CYP-001`) | 0 | 0 | 0 | 1 | `cypress-automation/cypress/e2e/maintenance-request.cy.js` |
| **Apache JMeter** | 3 (`PERF-001` to `PERF-003`) | 0 | 0 | 0 | 3 | `jmeter/*.jmx` |
| **Total** | **10** | **6** | **6** | **0** | **4** | — |

---

## 2. Selenium Automation Results (`SEL-001` to `SEL-006`)

Executed via `mvn clean test` in `selenium-automation/` against `https://fixmyflat-software.vercel.app/` using headless Google Chrome 158:

| Test Case ID | Test Method | Description | Final Status | Notes |
|---|---|---|---|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | Verify demo role-selection login as Resident | **PASS** | Verified login screen, pre-filled demo contact, and landing dashboard |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | Verify Resident dashboard & role isolation | **PASS** | Verified 5 Resident nav items and absence of Manager/Technician elements |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | Verify empty form validation errors | **PASS** | Verified all 4 inline field errors + warning toast; total request count stayed `5` |
| `SEL-004` | `SEL-004_verifyMaintenanceRequestCreation` | Verify request creation & LocalStorage persistence | **PASS** | Created `#FMF-1049`; verified on Resident dashboard before and after refresh |
| `SEL-005` | `SEL-005_verifyManagerTechnicianAssignment` | Verify Manager assigns Technician (`TECH-1`) | **PASS** | Assigned Rahul Verma (`TECH-1`); verified table status changed to `Assigned` |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | Verify Technician status lifecycle & persistence | **PASS** | Progressed `Assigned` -> `Accepted` -> `In Progress` -> `Completed`; persisted after refresh |

### Initial Run Finding (`BUG-001`)
During the initial Selenium execution, `SEL-003` through `SEL-006` failed with `ElementClickInterceptedException` on `#btn-open-raise-request` (`New Maintenance Request`) because the login confirmation toast (`.toast-item` at `top: 20px; right: 20px` with `pointer-events: auto`) overlapped the top-right header CTA button for ~3.4 seconds.
- **Defect Documented:** `BUG-001` in `documentation/Defect_Report.xlsx`.
- **Evidence Preserved:** `documentation/evidence/BUG-001_toast_click_intercepted.png`.
- **Test Adaptation (without modifying the AUT):** `BasePage.waitForToastsToDismiss()` waits explicitly for the auto-dismissing toast to become invisible before clicking top-right header buttons, enabling full verification of `SEL-003` through `SEL-006`.

---

## 3. Cypress Automation Status (`CYP-001`)

- **Implementation:** Completed in `cypress-automation/cypress/e2e/maintenance-request.cy.js`, `cypress-automation/cypress.config.js`, `cypress-automation/package.json`, `cypress-automation/cypress/fixtures/validationMessages.json`, and `cypress-automation/cypress/support/`.
- **Execution Status:** **Not Executed (Blocked by Host Disk Space)** — Running `npm install` began downloading Cypress `14.5.4`, but failed during archive extraction (`EEXIST` / incomplete unzip) because the local macOS volume (`/System/Volumes/Data`) had only **147–189 MiB** of free disk space (`100%` capacity).

---

## 4. JMeter Performance Testing Status (`PERF-001` to `PERF-003`)

- **Implementation:** Completed all three JMeter test plans (`FixMyFlat_LoadTest.jmx`, `FixMyFlat_StressTest.jmx`, `FixMyFlat_SpikeTest.jmx`) targeting the actual Vercel-hosted HTML, CSS, and JS files.
- **Execution Status:** **Not Executed (Blocked by Host Disk Space)** — Running `brew install jmeter` failed while downloading the `jmeter 5.6.3` bottle (`curl: (23) Failure writing output to destination`) due to the same host disk capacity limit (`147–189 MiB` free).

---

## 5. Jenkins CI/CD Pipeline Status

- **Implementation:** Declarative `Jenkinsfile` created with all 8 required stages (`Checkout`, `Environment Setup`, `Selenium Build`, `Selenium Automation`, `Cypress Automation`, `JMeter Performance Testing`, `Publish Reports and Artifacts`, `Final Build Status`).
- **Execution Status:** **Implemented, Not Executed** — Jenkins LTS (`2.580.2`) is installed on the host, but full local pipeline execution requires freeing disk space for Cypress and JMeter installation.
