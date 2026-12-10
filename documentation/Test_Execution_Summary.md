# FixMyFlat — Test Execution Summary

**Application Under Test (AUT):** FixMyFlat (Apartment Maintenance Management System)  
**Live Firebase URL:** https://fixmyflat-76a9a.web.app/ (Firebase Spark Plan)  
**Application Source Repository:** https://github.com/Vrutti88/fixmyflat-software.git  
**Testing Repository:** https://github.com/Vrutti88/Software-Testing-Project.git  
**Latest Execution Date:** 2026-12-10  
**Environment:** macOS (Apple Silicon `aarch64`), OpenJDK `21.0.13.1`, Apache Maven `3.10.1`, Node.js `v24.10.0`, Cypress `14.5.4`, Apache JMeter `5.6.3`, Google Chrome `158.0.8127.108`

---

## 1. Overall Execution Summary

| Suite / Tool | Planned | Executed | Passed | Failed | Skipped | Report / Artifact Location |
|---|---:|---:|---:|---:|---:|---|
| **Firestore Security Rules (`node --test`)** | 6 | 6 | 6 | 0 | 0 | `FixMyFlat-Software/tests/security/firestore.rules.test.mjs` |
| **Selenium WebDriver + TestNG (POM)** | 6 (`SEL-001`–`SEL-006`) | 4 | 4 | 0 | 2 | `reports/extent-reports/FixMyFlat_ExtentReport.html` |
| **Cypress (JavaScript)** | 8 (`CYP-001`–`CYP-008`) | 6 | 6 | 0 | 2 | `reports/cypress-reports/cypress-junit-0497219e342411fa1f69cd6b0a813c7e.xml` |
| **Apache JMeter** | 3 (`PERF-001`–`PERF-003`) | 3 | 3 | 0 | 0 | `jmeter/results/*-report/index.html` |
| **Total** | **23** | **19** | **19** | **0** | **4** | — |

> **Why 4 elevated-role tests (`SEL-005`, `SEL-006`, `CYP-006`, `CYP-007`) are Skipped:**  
> After hardening Firebase Authentication Custom Claims and `firestore.rules`, public self-registration in the browser is strictly locked to the `Resident` role. Elevated `Manager` and `Technician` accounts must be provisioned by an administrator via `FixMyFlat-Software/scripts/provision-role.js` (`firebase-admin`) and supplied through `FMF_MANAGER_*` / `FMF_TECH_*` environment variables (or Jenkins credentials). Rather than weakly faking roles or loosening security rules, those 4 tests skip cleanly when elevated credentials are not injected.

---

## 2. Firestore Security Rules Verification (`6 / 6 Passed`)

Executed via Firebase Firestore Emulator (`firebase emulators:exec --only firestore --project fixmyflat-76a9a "node --test firestore.rules.test.mjs"`) in `1844.4 ms`:
1. Unauthenticated users denied read/write access across `requests`, `users`, `technicians`, and `notifications`.
2. Resident blocked from creating or updating elevated `roleKey` / `role` (`manager`, `technician`, `committee`), while allowed safe profile fields (`phone`).
3. Resident can create valid requests without photos (`hasPhoto: false`, `photoUrl: null`), blocked from storing Base64 image payloads or spoofing another `residentUid`, isolated from reading other residents' requests, and allowed to submit ratings only on `Closed` requests.
4. Technician can read only requests assigned to their `uid` and transition strictly along `Assigned -> Accepted -> In Progress -> Completed`.
5. Manager can assign technicians, manage `technicians/{techId}`, and close jobs, while request deletion remains disabled.
6. Notifications prevent cross-user reading, sender spoofing, and content tampering.

---

## 3. Selenium Automation Results (`4 Passed, 0 Failed, 2 Skipped — 37.973 s`)

Executed via `mvn -B clean test -Dheadless=true` in `selenium-automation/` against `https://fixmyflat-76a9a.web.app/`:

| Test Case ID | Test Method | Description | Time | Status | Notes |
|---|---|---|---:|---|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | Verify Firebase Email/Password Sign In | `13.461 s` | **PASS** | Registered Resident, signed out, signed in (`Signed in as ...` toast confirmed), verified `Firebase Cloud Connected` banner & Resident dashboard |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | Verify Resident role policy & dashboard isolation | `3.129 s` | **PASS** | Verified public signup restricts to Resident (`[data-testid="signup-role-policy"]`), Manager/Tech/Committee blocked, 5 Resident nav links visible |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | Verify empty form validation & Spark photo notice | `2.227 s` | **PASS** | Verified Spark disabled photo message (`[data-testid="photo-upload-unavailable"]`), all 4 inline errors + toast, request count unchanged |
| `SEL-004` | `SEL_004_verifyMaintenanceRequestCreation` | Verify request creation & Cloud Firestore persistence | `3.987 s` | **PASS** | Created `#FMF-104962` without photo; persisted across browser refresh |
| `SEL-005` | `SEL_005_verifyManagerTechnicianAssignment` | Verify Manager assigns Technician | `0.000 s` | **SKIP** | Requires provisioned `FMF_MANAGER_EMAIL` / `FMF_MANAGER_PASSWORD` |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | Verify Technician status update & persistence | `0.000 s` | **SKIP** | Requires provisioned `FMF_MANAGER_*` & `FMF_TECH_*` |

### Application Defects Caught & Resolved During Verification
1. **`BUG-001` (UI Toast Overlap — Open):** Toast `.toast-item` overlaps `#btn-open-raise-request` / `#btn-mgr-manage-all` for ~3.4 s (`documentation/evidence/BUG-001_toast_click_intercepted.png`). Logged as `BUG-001` in `documentation/Defect_Report.xlsx`; tests use `BasePage.waitForToastsToDismiss()`.
2. **Resolved During Audit:** Caught missing `'role' in request.auth.token` guard in `firestore.rules` (which caused `Property role is undefined on object` on Resident writes) and duplicate `USER_CHANGED` route resets in `js/state.js`; both were fixed, tested, and deployed cleanly.

---

## 4. Cypress E2E Results (`6 Passed, 0 Failed, 2 Pending — 56.652 s`)

Executed via `npm run cy:run:headless` in `cypress-automation/` against `https://fixmyflat-76a9a.web.app/` (Electron 130 headless):
- **Report Location:** `reports/cypress-reports/cypress-junit-0497219e342411fa1f69cd6b0a813c7e.xml`

| Scenario ID | Scenario Name | Duration | Status |
|---|---|---:|---|
| `CYP-001` | Empty Maintenance Request Validation & Spark Photo Restriction | `15.333 s` | **PASS** |
| `CYP-002` | Successful Resident Registration and Email/Password Login | `11.760 s` | **PASS** |
| `CYP-003` | Successful Maintenance Request Creation without Photo | `10.900 s` | **PASS** |
| `CYP-004` | Maintenance Request Persistence in Cloud Firestore After Refresh | `11.989 s` | **PASS** |
| `CYP-005` | Unauthorized Resident Access & Role Escalation Restrictions | `4.447 s` | **PASS** |
| `CYP-006` | Manager Technician Assignment | — | **SKIP (Pending)** |
| `CYP-007` | Technician Status Update | — | **SKIP (Pending)** |
| `CYP-008` | Firebase Authentication & Cloud Error Handling | `1.609 s` | **PASS** |

---

## 5. JMeter Performance Testing Results (`PERF-001` to `PERF-003`)

Executed via Apache JMeter `5.6.3` in non-GUI mode against `https://fixmyflat-76a9a.web.app/` (targeting Firebase Hosting static asset delivery — **not** Firestore database writes or Firebase Auth RPCs):

| Scenario | Profile | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th / 95th Pct (ms) | Throughput | Error % |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `PERF-001` Load Test | 10 users, 10s ramp, 60s | 729 | 250.4 | 61 | 5 / 3048 | 667.0 / 1072.0 | 12.36 req/s | 0.00% |
| `PERF-002` Stress Test | 10 → 25 → 50 → 100 users | 3,411 | 182.8 | 35 | 4 / 12026 | 202.0 / 743.8 | 49.55 req/s | 0.00% |
| `PERF-003` Spike Test | 5 → 60 (2s ramp) → 5 users | 2,679 | 46.65 | 30 | 4 / 429 | 108.0 / 136.0 | 60.62 req/s | 0.00% |

See `documentation/Performance_Test_Report.md` for full per-stage and per-phase metrics.

---

## 6. Jenkins CI/CD Pipeline Status

- **Implementation:** Declarative `Jenkinsfile` upgraded with portable Linux/macOS Java, Chrome, and JMeter discovery, configurable `RUN_JMETER` boolean parameter, optional masked `USE_STAFF_CREDENTIALS` Jenkins credential bindings (`fmf-manager-creds`, `fmf-tech-creds`), JUnit `TEST-*.xml` & Cypress XML publishing, and artifact archiving.
- **Execution Status:** **Implemented – Execution Pending** (post-hardening Jenkins trigger has not been executed inside a live Jenkins controller in this audit).
