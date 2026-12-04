# FixMyFlat — Test Execution Summary

**Application Under Test (AUT):** FixMyFlat (`https://fixmyflat-software.vercel.app/`)  
**AUT Source Repository:** `https://github.com/Vrutti88/fixmyflat-software.git`  
**Execution Date:** 2026-12-04  
**Environment:** macOS (aarch64), OpenJDK `21.0.13.1`, Apache Maven `3.10.1`, Google Chrome `158.0.8127.108` (headless)

---

## 1. Overall Execution Overview

| Suite / Tool | Planned Scenarios | Executed | Passed | Failed | Skipped / Blocked | Status |
|---|---:|---:|---:|---:|---:|---|
| **Selenium WebDriver + TestNG (POM)** | 6 | 6 | 6 | 0 | 0 | Completed and Verified |
| **Cypress (JavaScript E2E)** | 1 | 0 | 0 | 0 | 1 | Implemented, Execution Blocked (Disk Space) |
| **Apache JMeter (Performance)** | 3 | 0 | 0 | 0 | 3 | Implemented, Execution Blocked (Disk Space) |
| **Total** | **10** | **6** | **6** | **0** | **4** | **Partial Execution (Selenium Verified)** |

---

## 2. Selenium TestNG Execution Breakdown

Command executed inside `selenium-automation/`:
```bash
JAVA_HOME=/opt/homebrew/opt/openjdk@21 PATH="/opt/homebrew/opt/openjdk@21/bin:$PATH" mvn clean test
```

### Initial Run Observation (Genuine Defect Discovery)
On the initial execution (`Tests run: 6, Failures: 4`), `SEL-001` and `SEL-002` passed while `SEL-003` through `SEL-006` failed with `ElementClickInterceptedException` because the post-login toast notification (`Signed in as Vrutti Patil (Resident)`) renders in the top-right corner (`css/style.css` `.toast-item` with `pointer-events: auto`) directly over `#btn-open-raise-request` (`New Maintenance Request`) for ~3.4 seconds.
- Logged as **`BUG-001`** in `documentation/Defect_Report.xlsx`.
- Failure screenshot preserved at `documentation/evidence/BUG-001_toast_click_intercepted.png`.

### Final Verified Run (With Explicit Wait for Toast Dismissal)
`Tests run: 6, Failures: 0, Errors: 0, Skipped: 0` (Duration: `45.85 s`).

| Test ID | Method Name | Description | Status | Notes |
|---|---|---|---|---|
| **SEL-001** | `SEL_001_verifyUserLogin` | Verify User Login via demo role selector | **PASS** | Resident demo login verified |
| **SEL-002** | `SEL_002_verifyResidentRoleSelection` | Verify Resident dashboard & role isolation | **PASS** | Manager/Technician views verified absent |
| **SEL-003** | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | Verify empty form validation & no record creation | **PASS** | All 4 field errors verified; count unchanged |
| **SEL-004** | `SEL_004_verifyMaintenanceRequestCreation` | Verify request creation & LocalStorage persistence | **PASS** | Created `#FMF-1049`; persisted after refresh |
| **SEL-005** | `SEL_005_verifyManagerTechnicianAssignment` | Verify Manager assigns Technician `TECH-1` | **PASS** | Assigned `Rahul Verma`; status updated to `Assigned` |
| **SEL-006** | `SEL_006_verifyTechnicianStatusUpdate` | Verify Technician status transitions & persistence | **PASS** | `Assigned -> Accepted -> In Progress -> Completed`, persisted after refresh |

### Generated Artifacts
- **Extent Report:** `reports/extent-reports/FixMyFlat_ExtentReport.html`
- **Log4j2 Execution Log:** `reports/logs/fixmyflat-automation.log`
- **TestNG Surefire Reports:** `selenium-automation/target/surefire-reports/`
- **Failure Evidence Screenshot (`BUG-001`):** `documentation/evidence/BUG-001_toast_click_intercepted.png`

---

## 3. Cypress & JMeter Execution Status (Environment Blocker)

During execution on the local macOS machine, `/System/Volumes/Data` reached **100% disk capacity (`147–189 MiB` free out of `228 GiB`)**:
- **Cypress (`CYP-001`):** `npm install` downloaded Cypress `14.5.4` but failed during archive extraction due to insufficient disk space. The test script (`cypress-automation/cypress/e2e/maintenance-request.cy.js`) and configuration (`cypress.config.js`) are complete and ready to run once disk space is available or on a Jenkins agent.
- **Apache JMeter (`PERF-001`, `PERF-002`, `PERF-003`):** `brew install jmeter` (`5.6.3`) failed with `curl: (23) Failure writing output to destination` due to insufficient disk space. All three `.jmx` plans are complete and ready for non-GUI CLI execution.

---

## 4. LocalStorage & Test Data Strategy

FixMyFlat persists state solely in browser `localStorage` under four keys (`fixmyflat_requests_v1`, `fixmyflat_notifs_v1`, `fixmyflat_user_v1`, `fixmyflat_techs_v1`). Because `localStorage` is not shared across separate browser instances, each Selenium `@Test` clears `localStorage` at setup for clean isolation, and multi-role workflows (`SEL-005`, `SEL-006`) prepare prerequisite records cleanly within the same browser session.
