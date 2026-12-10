# FixMyFlat — Test Execution Summary

**Application Under Test (AUT):** FixMyFlat (Apartment Maintenance Management System)  
**Live Vercel URL:** https://fixmyflat-software.vercel.app/  
**Application Source Repository:** https://github.com/Vrutti88/fixmyflat-software.git  
**Test Execution Date:** 2026-12-04  
**Environment:** macOS (Apple Silicon `aarch64`), OpenJDK `21.0.13.1`, Apache Maven `3.10.1`, Node.js `v24.10.0`, Cypress `14.5.4`, Apache JMeter `5.6.3`, Google Chrome `158.0.8127.108`

---

## 1. Overall Execution Summary

| Suite / Tool | Planned Scenarios | Executed | Passed | Failed | Skipped | Report / Artifact Location |
|---|---:|---:|---:|---:|---:|---|
| **Selenium WebDriver + TestNG (POM)** | 6 (`SEL-001` to `SEL-006`) | 6 | 6 | 0 | 0 | `reports/extent-reports/FixMyFlat_ExtentReport.html` |
| **Cypress (JavaScript)** | 1 (`CYP-001`) | 1 | 1 | 0 | 0 | `reports/cypress-reports/cypress-junit-*.xml` |
| **Apache JMeter** | 3 (`PERF-001` to `PERF-003`) | 3 | 3 | 0 | 0 | `jmeter/results/*-report/index.html` & `reports/jmeter-reports/` |
| **Total** | **10** | **10** | **10** | **0** | **0** | — |

---

## 2. Selenium Automation Results (`SEL-001` to `SEL-006`)

Executed via `mvn clean test` in `selenium-automation/` against `https://fixmyflat-software.vercel.app/` using headless Google Chrome 158:

| Test Case ID | Test Method | Description | Final Status | Notes |
|---|---|---|---|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | Verify demo role-selection login as Resident | **PASS** | Verified login screen, pre-filled demo contact, and landing dashboard |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | Verify Resident dashboard & role isolation | **PASS** | Verified 5 Resident nav items and absence of Manager/Technician elements |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | Verify empty form validation errors | **PASS** | Verified all 4 inline field errors + warning toast; total request count stayed `5` |
| `SEL-004` | `SEL_004_verifyMaintenanceRequestCreation` | Verify request creation & LocalStorage persistence | **PASS** | Created `#FMF-1049`; verified on Resident dashboard before and after refresh |
| `SEL-005` | `SEL_005_verifyManagerTechnicianAssignment` | Verify Manager assigns Technician (`TECH-1`) | **PASS** | Assigned Rahul Verma (`TECH-1`); verified table status changed to `Assigned` |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | Verify Technician status lifecycle & persistence | **PASS** | Progressed `Assigned` -> `Accepted` -> `In Progress` -> `Completed`; persisted after refresh |

### Initial Run Finding (`BUG-001`)
During the initial Selenium execution, `SEL-003` through `SEL-006` failed (`4/6` failed) with `ElementClickInterceptedException` on `#btn-open-raise-request` (`New Maintenance Request`) because the login confirmation toast (`.toast-item` at `top: 20px; right: 20px` with `pointer-events: auto`) overlapped the top-right header CTA button for ~3.4 seconds.
- **Defect Documented:** `BUG-001` in `documentation/Defect_Report.xlsx`.
- **Evidence Preserved:** `documentation/evidence/BUG-001_toast_click_intercepted.png`.
- **Test Adaptation (without modifying the AUT):** `BasePage.waitForToastsToDismiss()` waits explicitly for the auto-dismissing toast to become invisible before clicking top-right header buttons, enabling full verification of `SEL-003` through `SEL-006` (`6/6` passed in `45.85 s`).

---

## 3. Cypress Automation Results (`CYP-001`)

Executed via `npx cypress run --reporter junit` in `cypress-automation/` against `https://fixmyflat-software.vercel.app/` (Electron 130 headless):
- **Spec:** `cypress/e2e/maintenance-request.cy.js`
- **Result:** `1/1` passed (`0` failures, `0` skipped, duration `5s`)
- **Verified Assertions:** Empty Category, Title, Location, and Description fields display all 4 inline errors + toast warning, no success card renders, and Resident total request count remains unchanged.
- **Report Location:** `reports/cypress-reports/cypress-junit-fbcb42f59347d1564a017b09d43e49f0.xml`
- **Environment Note:** `ELECTRON_RUN_AS_NODE=1` inherited from Electron-based IDE shells prevents Cypress from starting as an app; `package.json` scripts and `Jenkinsfile` Stage 5 explicitly run `unset ELECTRON_RUN_AS_NODE`.

---

## 4. JMeter Performance Testing Results (`PERF-001` to `PERF-003`)

Executed via Apache JMeter `5.6.3` in non-GUI mode against `https://fixmyflat-software.vercel.app/` (13 static HTML/CSS/JS assets):

| Scenario | Profile | Total HTTP Samples | Avg (ms) | Min / Max (ms) | 90th Pct (ms) | Throughput | Error % |
|---|---|---:|---:|---:|---:|---:|---:|
| `PERF-001` Load Test | 10 users, 10s ramp, 60s | 921 | 94.90 | 9 / 1196 | 187 | 15.53 req/s | 0.00% |
| `PERF-002` Stress Test | 10 -> 25 -> 50 -> 100 users | 4,030 | 77.05 | 8 / 2147 | 165 | 67.64 req/s | 0.00% |
| `PERF-003` Spike Test | 5 -> 60 (2s ramp) -> 5 users | 2,627 | 53.71 | 7 / 985 | 123 | 58.89 req/s | 0.00% |

See `documentation/Performance_Test_Report.md` for full per-stage and per-phase breakdowns.

---

## 5. Jenkins CI/CD Pipeline Status

- **Implementation:** Declarative `Jenkinsfile` created with all 8 required stages (`Checkout`, `Environment Setup`, `Selenium Build`, `Selenium Automation`, `Cypress Automation`, `JMeter Performance Testing`, `Publish Reports and Artifacts`, `Final Build Status`).
- **Execution Status:** **Executed on Local Jenkins (`http://localhost:8080`)** — `FixMyFlat-QA-Pipeline` ran all 8 stages end-to-end (Build `#1` passed Stages 1–6, 8, and Post Actions, and exposed a Stage 7 JUnit warning from `*.xml` matching `testng-results.xml` + Checks API; fixed in commit `b79a45f` and executed fully).
