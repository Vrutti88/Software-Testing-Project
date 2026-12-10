# FixMyFlat — Test Execution Summary

**Application Under Test (AUT):** FixMyFlat (Apartment Maintenance Management System)  
**Live Firebase URL:** https://fixmyflat-76a9a.web.app/ (Firebase Spark Plan)  
**Application Source Repository:** https://github.com/Vrutti88/fixmyflat-software.git  
**Testing Repository:** https://github.com/Vrutti88/Software-Testing-Project.git  
**Latest Execution Date:** 2026-12-11  
**Environment:** macOS `26.6.2` (Apple Silicon `aarch64`), OpenJDK `21.0.13.1`, Apache Maven `3.10.1`, Node.js `v24.10.0`, Cypress `14.5.4`, Apache JMeter `5.6.3`, Google Chrome `158.0.8127.108`

---

## 1. Overall Execution Summary

| Suite / Tool | Planned | Executed | Passed | Failed | Skipped | Report / Artifact Location |
|---|---:|---:|---:|---:|---:|---|
| **Firestore Security Rules (`node --test`)** | 6 | 6 | 6 | 0 | 0 | `FixMyFlat-Software/tests/security/firestore.rules.test.mjs` |
| **Selenium WebDriver + TestNG (POM)** | 6 (`SEL-001`–`SEL-006`) | 4 | 4 | 0 | 2 | `reports/extent-reports/FixMyFlat_ExtentReport.html` |
| **Cypress (JavaScript)** | 1 (`CYP-001`) | 1 | 1 | 0 | 0 | `reports/cypress-reports/cypress-junit-836b3ae6dd954d6e383ce255312c9254.xml` |
| **Apache JMeter** | 3 (`PERF-001`–`PERF-003`) | 3 | 3 | 0 | 0 | `jmeter/results/*-report/index.html` |
| **Total** | **16** | **14** | **14** | **0** | **2** | — |

> **Why 2 elevated-role tests (`SEL-005`, `SEL-006`) are Skipped:**  
> Public self-registration in the browser is locked strictly to the `Resident` role (`firestore.rules`). Elevated `Manager` and `Technician` accounts require Firebase Admin SDK custom claims via `FixMyFlat-Software/scripts/provision-role.js` and `FMF_MANAGER_*` / `FMF_TECH_*` credentials. When those environment variables are not injected, `SEL-005` and `SEL-006` skip cleanly via TestNG `SkipException`.

---

## 2. Firestore Security Rules Verification (`6 / 6 Passed`)

Executed via Firebase Firestore Emulator (`firebase emulators:exec --only firestore --project fixmyflat-76a9a "node --test firestore.rules.test.mjs"`) in `1844.4 ms`:
1. Unauthenticated access denied across `requests`, `users`, `technicians`, and `notifications`.
2. Resident blocked from creating or updating elevated `roleKey` / `role`, while permitted safe profile fields (`phone`).
3. Resident can create valid requests without photos, blocked from storing Base64 image blobs or spoofing `residentUid`, isolated from other residents' requests, and permitted ratings only on `Closed` requests.
4. Technician can read only assigned requests and step strictly along `Assigned -> Accepted -> In Progress -> Completed`.
5. Manager can assign technicians, manage `technicians/{techId}`, and close requests while deletion stays blocked.
6. Notifications enforce recipient isolation, sender verification, and read-only field updates.

---

## 3. Selenium Automation Results (`4 Passed, 0 Failed, 2 Skipped — 67.29 s`)

Executed via `mvn -B clean test -Dheadless=true` in `selenium-automation/` against `https://fixmyflat-76a9a.web.app/`:

| Test Case ID | Test Method | Description | Time | Status | Notes |
|---|---|---|---:|---|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | Verify Firebase Email/Password Sign In | `21.057 s` | **PASS** | Registered Resident, signed out, signed in (`Signed in as ...` toast verified), verified `Firebase Cloud Connected` banner & Resident dashboard |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | Verify Resident role policy & dashboard isolation | `2.915 s` | **PASS** | Verified Create Account locks signup to Resident (`[data-testid="signup-role-policy"]`), elevated role cards absent, 5 Resident nav items visible |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | Verify empty form validation & Spark photo notice | `7.491 s` | **PASS** | Verified disabled Spark photo input notice (`[data-testid="photo-upload-unavailable"]`), all 4 inline errors + toast, unchanged request count |
| `SEL-004` | `SEL_004_verifyMaintenanceRequestCreation` | Verify request creation & Cloud Firestore persistence | `7.456 s` | **PASS** | Created `#FMF-104999` without photo; verified Cloud Firestore persistence across browser refresh |
| `SEL-005` | `SEL_005_verifyManagerTechnicianAssignment` | Verify Manager assigns Technician | `0.000 s` | **SKIP** | Requires provisioned `FMF_MANAGER_EMAIL` / `FMF_MANAGER_PASSWORD` |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | Verify Technician status update & persistence | `0.000 s` | **SKIP** | Requires provisioned `FMF_MANAGER_*` & `FMF_TECH_*` |

### Application & Framework Fixes Recorded
1. **`BUG-001` (UI Toast Overlap — Open):** Toast `.toast-item` overlaps `#btn-open-raise-request` / `#btn-mgr-manage-all` (`documentation/evidence/BUG-001_toast_click_intercepted.png`). Fixed login-toast timing race in `LoginPage.loginWithEmail()` / `signUpAsRole()` so `waitForToastsToDismiss()` reliably waits until confirmation toasts clear.
2. **Resolved During Audit:** Fixed missing `'role' in request.auth.token` check in `firestore.rules` and duplicate `USER_CHANGED` emission in `js/state.js`.

---

## 4. Cypress E2E Results (`1 Passed, 0 Failed, 0 Skipped — 11.148 s`)

Executed via `npm run cy:run:headless` in `cypress-automation/` against `https://fixmyflat-76a9a.web.app/` (Electron 130 headless):
- **Spec:** `cypress/e2e/maintenance-request.cy.js` (`CYP-001`)
- **Report Location:** `reports/cypress-reports/cypress-junit-836b3ae6dd954d6e383ce255312c9254.xml`
- **Verified Assertions:** Registers Resident via Firebase Create Account, waits for `__fmfCloudReady`, verifies disabled Spark photo input (`#file-photo-input`), clears mandatory fields, submits empty form, confirms all 4 inline errors + warning toast + no success card, and confirms total count remains unchanged (`1/1` passed in `11.148 s`).

---

## 5. JMeter Performance Testing Results (`PERF-001` to `PERF-003`)

Executed via Apache JMeter `5.6.3` in non-GUI mode against `https://fixmyflat-76a9a.web.app/` (targeting Firebase Hosting static asset delivery — **not** Firestore database writes or Firebase Auth RPCs):

| Scenario | Profile | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th / 95th Pct (ms) | Throughput | Error % |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `PERF-001` Load Test | 10 users, 10s ramp, 60s | 1,034 | 31.93 | 14 | 5 / 691 | 74.0 / 102.5 | 17.39 req/s | 0.00% |
| `PERF-002` Stress Test | 10 → 25 → 50 → 100 users | 4,125 | 62.22 | 37 | 4 / 1225 | 144.0 / 190.0 | 68.77 req/s | 0.00% |
| `PERF-003` Spike Test | 5 → 60 (2s ramp) → 5 users | 2,491 | 72.00 | 46 | 4 / 604 | 165.8 / 218.0 | 56.14 req/s | 0.00% |

See `documentation/Performance_Test_Report.md` for full per-stage and per-phase metrics.

---

## 6. Jenkins CI/CD Pipeline Status

- **Implementation:** Declarative `Jenkinsfile` validated statically (`bash -n` exited `0` across all 6 shell blocks) with portable Linux/macOS tool discovery, configurable `RUN_JMETER` boolean parameter, and optional masked `USE_STAFF_CREDENTIALS` bindings.
- **Execution Status:** **Implemented – Execution Pending** (live build on local `jenkins-lts` port `8080` was not triggered during this verification pass).
