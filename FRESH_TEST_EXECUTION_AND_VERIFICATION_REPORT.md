# FixMyFlat – Fresh Test Execution and Verification Report

**Application Under Test (AUT):** FixMyFlat (`https://fixmyflat-76a9a.web.app/`, Firebase Spark Plan)  
**Fresh Execution Date:** 2026-12-11 (IST)  
**Verified Source Repositories:**  
- Application: `https://github.com/Vrutti88/fixmyflat-software.git`  
- Testing Framework: `https://github.com/Vrutti88/Software-Testing-Project.git`

---

## 1. Environment

All tools were inspected directly via terminal commands prior to running any tests (no unnecessary reinstallation or downgrade was performed):

| Component | Verified Version / Status |
|---|---|
| **Operating System** | macOS `26.6.2` (Build `25G83`, Apple Silicon `arm64` / `aarch64`) |
| **Java** | OpenJDK `21.0.13.1` (`/opt/homebrew/opt/openjdk@21`) |
| **Maven** | Apache Maven `3.10.1` |
| **Node.js** | `v24.10.0` |
| **npm** | `11.6.0` |
| **Google Chrome** | `Google Chrome 158.0.8127.108` |
| **Cypress** | Package `14.5.4` / Binary `14.5.4` (Bundled Electron `33.2.1`, Node `20.18.1`) |
| **Apache JMeter** | `5.6.3` |
| **Jenkins** | Homebrew `jenkins-lts` installed (`/opt/homebrew/opt/jenkins-lts`, Java daemon listening on port `8080`; CLI `jenkins` binary not on PATH; pipeline build not triggered in this verification) |
| **Live AUT Reachability** | `https://fixmyflat-76a9a.web.app/` returned `HTTP/2 200` |

---

## 2. Selenium (`mvn -B clean test -Dheadless=true`)

Executed cleanly against the live Firebase site (`https://fixmyflat-76a9a.web.app/`) after backing up the prior report to `reports/historical-backup/extent-reports/FixMyFlat_ExtentReport.html`.

- **Passed:** `4` (`SEL-001` to `SEL-004`)
- **Failed:** `0`
- **Skipped:** `2` (`SEL-005`, `SEL-006` — intentionally skipped when `FMF_MANAGER_*` / `FMF_TECH_*` credentials are not supplied)
- **Total Suite Execution Time:** `67.29 s` (`TestSuite` XML total; Maven reactor `01:09 min`)
- **Extent Report Location:** `reports/extent-reports/FixMyFlat_ExtentReport.html` (fresh copy also saved at `reports/fresh-verification/FixMyFlat_ExtentReport_fresh.html`)
- **TestNG / Surefire XML:** `selenium-automation/target/surefire-reports/TEST-TestSuite.xml`
- **Log4j2 Log:** `reports/logs/fixmyflat-automation.log`

| Test Case ID | Test Method Name | Execution Status | Duration | Notes |
|---|---|---|---|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | **PASS** | `21.057 s` | Verified `Firebase Cloud Connected` banner, registered Resident account (`fmf.res.<ts>@example.com`), signed out, signed in with Email/Password, verified Resident role badge & landing dashboard. |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | **PASS** | `2.915 s` | Verified Create Account locks signup to Resident (`[data-testid="signup-role-policy"]`), elevated role cards absent, 5 Resident nav items present, Manager/Technician views hidden. |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | **PASS** | `7.491 s` | Verified disabled photo notice (`[data-testid="photo-upload-unavailable"]`, `#file-photo-input` disabled), cleared mandatory fields, confirmed 4 inline errors + warning toast, request count unchanged. |
| `SEL-004` | `SEL_004_verifyMaintenanceRequestCreation` | **PASS** | `7.456 s` | Created Plumbing request `#FMF-104999` without photo, verified card on Resident dashboard, refreshed browser, confirmed Cloud Firestore persistence. *(Re-run passed cleanly after fixing delayed login-toast race described in Section 6.)* |
| `SEL-005` | `SEL_005_verifyManagerTechnicianAssignment` | **SKIP** | `0.000 s` | Requires pre-provisioned `FMF_MANAGER_EMAIL` / `FMF_MANAGER_PASSWORD` custom-claim credentials (`scripts/provision-role.js`). |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | **SKIP** | `0.000 s` | Requires pre-provisioned `FMF_MANAGER_*` and `FMF_TECH_*` custom-claim credentials (`scripts/provision-role.js`). |

**Failure Details During Fresh Run:** On the initial fresh Selenium run, `SEL-004` failed (`ElementClickInterceptedException`) on `#btn-open-raise-request` before the fix in `LoginPage.java` (detailed in Sections 6 and 7). After fixing that race condition and rerunning the full suite, `SEL-001` through `SEL-004` all passed (`0` failures).

---

## 3. Cypress (`npm run cy:run:headless`)

Executed freshly in `cypress-automation/` using Cypress `14.5.4` (Electron `130` headless) against `https://fixmyflat-76a9a.web.app/` with `slowMoDelayMs=0`, matching the requested single mandatory test case (`CYP-001`) while preserving historical XML under `reports/historical-backup/cypress-reports/`.

- **Passed:** `1` (`CYP-001`)
- **Failed:** `0`
- **Skipped / Pending:** `0`
- **Execution Time:** `11.148 s` test duration (`11.337 s` JUnit suite total)
- **Failure Details:** None (`0` failure screenshots generated)
- **JUnit XML Report Location:** `reports/cypress-reports/cypress-junit-836b3ae6dd954d6e383ce255312c9254.xml` (copy archived in `reports/fresh-verification/`)

| Test Case ID | Test Case Name | Execution Status | Duration | Notes |
|---|---|---|---|---|
| `CYP-001` | `CYP-001: Verify Empty Maintenance Request Submission is rejected with validation messages` | **PASS** | `11.148 s` | Clears `localStorage` and `firebaseLocalStorageDb`, registers a fresh Resident, waits for `__fmfCloudReady`, verifies disabled Spark photo input, submits empty form, asserts 4 inline errors + toast + no success card + unchanged count. |

*(Coverage Note: Additional end-to-end scenarios `SEL-001`–`SEL-006` live in Selenium per project division of coverage.)*

---

## 4. JMeter (Non-GUI Fresh Execution vs. Historical Baseline)

All three test plans target **only the 15 static HTML, CSS, and JS assets** served over HTTPS from Firebase Hosting (`https://fixmyflat-76a9a.web.app/`): `/`, `/css/{style,animations,responsive}.css`, and 11 `/js/*.js` modules. They measure CDN delivery latency, HTTP `200 OK` assertions, and concurrency scaling — **not** Firebase Auth or Cloud Firestore database writes.

All counts below come directly from the **JMeter HTML Dashboard `Total` row (`statistics.json`)**, which counts HTTP sampler requests and excludes parent `TransactionController` rows. Historical baselines in `jmeter/results/` were preserved untouched; fresh outputs were written to `jmeter/fresh-results/`.

### Fresh Execution Results (`jmeter/fresh-results/`)

| Plan ID | Thread Configuration | HTTP Samples | Avg (ms) | Median (ms) | Min (ms) | Max (ms) | P90 (ms) | P95 (ms) | Throughput | Error % | Result JTL & Dashboard |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **PERF-001 (Load)** | `10` users, `10 s` ramp, `60 s` duration | `1,034` | `31.93` | `14` | `5` | `691` | `74.0` | `102.5` | `17.39 req/s` | `0.00%` | `jmeter/fresh-results/load-results.jtl` / `load-report/index.html` |
| **PERF-002 (Stress)** | Stepped `10 → 25 → 50 → 100` users (`15 s` each) | `4,125` | `62.22` | `37` | `4` | `1,225` | `144.0` | `190.0` | `68.77 req/s` | `0.00%` | `jmeter/fresh-results/stress-results.jtl` / `stress-report/index.html` |
| **PERF-003 (Spike)** | `5` baseline → `60` spike (`2 s` ramp) → `5` recovery (`15 s` each) | `2,491` | `72.00` | `46` | `4` | `604` | `165.8` | `218.0` | `56.14 req/s` | `0.00%` | `jmeter/fresh-results/spike-results.jtl` / `spike-report/index.html` |

#### Fresh Per-Stage / Per-Phase HTTP Sampler Breakdown (computed from `jmeter/fresh-results/*.jtl`, excluding parent TransactionController)
- **Stress (`PERF-002`):**
  - Stage 1 (`10` users): `281` samples, `40.51 ms` avg, `24.0 ms` med, `5 / 251 ms` min/max, `106 ms` p90, `121 ms` p95, `19.55 req/s`, `0` errors
  - Stage 2 (`25` users): `675` samples, `58.58 ms` avg, `35.0 ms` med, `5 / 256 ms` min/max, `139 ms` p90, `195 ms` p95, `46.18 req/s`, `0` errors
  - Stage 3 (`50` users): `1,075` samples, `56.99 ms` avg, `42.0 ms` med, `5 / 424 ms` min/max, `117 ms` p90, `160 ms` p95, `73.60 req/s`, `0` errors
  - Stage 4 (`100` users): `2,094` samples, `68.99 ms` avg, `40.0 ms` med, `4 / 1225 ms` min/max, `160 ms` p90, `204 ms` p95, `138.26 req/s`, `0` errors
- **Spike (`PERF-003`):**
  - Phase 1 Baseline (`5` users): `146` samples, `36.85 ms` avg, `14.0 ms` med, `5 / 403 ms` min/max, `93 ms` p90, `106 ms` p95, `9.99 req/s`, `0` errors
  - Phase 2 Spike (`60` users): `2,194` samples, `76.55 ms` avg, `52.0 ms` med, `4 / 604 ms` min/max, `173 ms` p90, `223 ms` p95, `148.00 req/s`, `0` errors
  - Phase 3 Recovery (`5` users): `151` samples, `39.82 ms` avg, `20.0 ms` med, `6 / 167 ms` min/max, `93 ms` p90, `105 ms` p95, `10.63 req/s`, `0` errors

### Preserved Historical Baseline (`jmeter/results/`)
- **PERF-001 (Load):** `729` samples, `250.40 ms` avg, `61 ms` med, `12.36 req/s`, `0.00%` error
- **PERF-002 (Stress):** `3,411` samples, `182.80 ms` avg, `35 ms` med, `49.55 req/s`, `0.00%` error
- **PERF-003 (Spike):** `2,679` samples, `46.65 ms` avg, `30 ms` med, `60.62 req/s`, `0.00%` error

---

## 5. Jenkins

- **Jenkins Installation Status:** `jenkins-lts` is installed via Homebrew (`/opt/homebrew/opt/jenkins-lts`) with a running Java process on TCP port `8080`.
- **Pipeline Validation Status:** All 6 embedded `sh` blocks in `Jenkinsfile` passed shell syntax validation (`bash -n` exited `0`). Referenced paths (`selenium-automation/target/surefire-reports/TEST-*.xml`, `reports/cypress-reports/*.xml`, `reports/**/*`, `jmeter/results/**/*`, `documentation/**/*`) match actual workspace paths.
- **Actual Build Status:** **Not executed** in this verification run (no build triggered against `localhost:8080`).
- **Remaining Configuration:**
  1. Ensure Jenkins has `Pipeline` and `JUnit` plugins enabled.
  2. Configure optional Jenkins username/password credentials `fmf-manager-creds` and `fmf-tech-creds` and enable `USE_STAFF_CREDENTIALS=true` if executing `SEL-005` / `SEL-006` inside CI.
  3. Trigger a build manually from the Jenkins UI.

---

## 6. Problems Found During Fresh Execution

1. **Selenium `SEL-004` Toast Timing Race (`ElementClickInterceptedException`):**
   - **Original Failure:** During the initial fresh Selenium run, `SEL-001`, `SEL-002`, and `SEL-003` passed, while `SEL-004` failed on `ResidentDashboardPage.openNewMaintenanceRequestForm()` clicking `#btn-open-raise-request` (`Other element would receive the click: <span class="toast-message">`).
   - **Root Cause:** `LoginPage.loginWithEmail()` returned immediately after `waitForCloudSync()`, slightly before the asynchronous `showToast("Signed in as ...", "success")` call in `FixMyFlat-Software/js/navigation.js` appended `.toast-item` into `#toast-container`. Because `BasePage.waitForToastsToDismiss()` checked `if (!driver.findElements(TOAST_ITEM).isEmpty())` before the toast spawned, it exited immediately right before the toast appeared over the top-right header CTA (`BUG-001`).
   - **Retest Result:** After fixing the wait in `LoginPage.java`, the entire Selenium suite passed (`4 Passed, 2 Skipped, 0 Failed`).

2. **Stale Pre-Firebase Helper in Cypress Support (`cypress/support/commands.js`):**
   - **Problem:** `cy.loginAsRole` still referenced removed demo selectors (`[data-testid="login-submit-btn"]` and `[data-testid="app-shell"]`).
   - **Fix Applied:** Replaced with an accurate `cy.registerResident` helper matching the live Firebase Sign Up flow and re-ran Cypress (`1/1 PASS`).

3. **Open Application UI Defect Preserved (`BUG-001`):**
   - Fixed-position toast notifications at `top: 20px; right: 20px` with `pointer-events: auto` still overlap top-right CTA buttons in the live AUT (`Open` in `documentation/Defect_Report.xlsx`).

---

## 7. Fixes Applied

| File Modified | Change Summary | Retest Result |
|---|---|---|
| `selenium-automation/src/test/java/pages/LoginPage.java` | Added `waitForToastMessageContaining("Signed in as")` to `loginWithEmail()` and `waitForToastMessageContaining("Account created")` to `signUpAsRole()` so `waitForToastsToDismiss()` reliably sees and waits out auth confirmation toasts instead of racing ahead of them. | Full Selenium suite re-run: `4 PASS, 2 SKIP, 0 FAIL` (`67.29 s`). |
| `cypress-automation/cypress/support/commands.js` | Replaced obsolete `loginAsRole` (`login-submit-btn` / `app-shell`) custom command with `registerResident` matching the live Firebase Auth UI selectors. | Fresh Cypress run: `1 PASS, 0 FAIL` (`11.148 s`). |

---

## 8. Final Verification Status Matrix

| Category | Status | Scope / Details |
|---|---|---|
| **Passed** | `SEL-001` to `SEL-004`, `CYP-001`, `PERF-001` to `PERF-003` | All Resident-facing UI flows, form validations, Cloud Firestore reload persistence, headless Chrome & Electron execution, and all 3 Firebase Hosting JMeter plans passed freshly with `0` failures and `0.00%` HTTP errors. |
| **Failed** | None (`0`) | No failing checks remain after the `LoginPage.java` fix and retest. |
| **Blocked / Skipped (Pending Credentials)** | `SEL-005`, `SEL-006` | Cleanly skipped via TestNG `SkipException` because Admin SDK-provisioned `FMF_MANAGER_*` / `FMF_TECH_*` credentials are not set in the local environment. |
| **Not Executed (CI Controller)** | Jenkins Pipeline Build | `Jenkinsfile` shell blocks validated cleanly via `bash -n`; live job execution on Jenkins `localhost:8080` was not triggered during this verification pass. |
| **Pending Manual Configuration** | Staff E2E Auth + Jenkins Job | Run `FixMyFlat-Software/scripts/provision-role.js` to create Manager/Technician claims if end-to-end execution of `SEL-005` / `SEL-006` is desired locally or in Jenkins. |

---

## 9. Remaining Limitations

1. **Admin Custom-Claim Accounts Required for Staff Selenium Tests:** Public signup intentionally blocks Manager and Technician role creation (`firestore.rules`), so `SEL-005` and `SEL-006` skip unless `FMF_MANAGER_*` and `FMF_TECH_*` credentials are injected via environment variables or Jenkins credentials.
2. **Firebase Spark Free Plan (No Photo Storage):** Cloud Storage requires the Blaze plan; persistent photo uploads remain disabled in the UI (`#file-photo-input` disabled) and rejected by `firestore.rules`.
3. **JMeter Static Scope:** JMeter HTTP samplers measure static Firebase Hosting CDN asset delivery only; database read/write concurrency under Cloud Firestore WebChannel streams is verified functionally via Selenium and Cypress rather than JMeter load generators.
4. **Jenkins Build Triggering:** Validated statically (`bash -n` and report path verification) without initiating a live controller build.
