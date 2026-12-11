# FixMyFlat – Fresh Test Execution and Verification Report

**Application Under Test (AUT):** FixMyFlat (`https://fixmyflat-76a9a.web.app/`, Firebase Spark Plan)  
**Verified Evidence Timestamp:** 2026-12-11 (IST)  
**Repositories:**  
- Application: `https://github.com/Vrutti88/fixmyflat-software.git`  
- Testing Framework: `https://github.com/Vrutti88/Software-Testing-Project.git`

---

## 1. Environment

| Component | Verified Version / Status |
|---|---|
| **Operating System** | macOS `26.6.2` (Apple Silicon `arm64` / `aarch64`) |
| **Java** | OpenJDK `21.0.13.1` (`/opt/homebrew/opt/openjdk@21`, bytecode target `21`) |
| **Maven** | Apache Maven `3.10.1` |
| **Node.js / npm** | Node.js `v24.10.0` / npm `11.6.0` |
| **Google Chrome** | `Google Chrome 158.0.8127.108` |
| **Cypress** | Package `14.5.4` / Binary `14.5.4` (Bundled Electron `33.2.1`) |
| **Apache JMeter** | `5.6.3` |
| **Jenkins** | Homebrew `jenkins-lts` installed (`/opt/homebrew/opt/jenkins-lts`); declarative `Jenkinsfile` implemented; build execution pending verification |
| **Live AUT Reachability** | `https://fixmyflat-76a9a.web.app/` (`HTTP/2 200`) |

---

## 2. Selenium (`mvn clean test`)

Verified from `selenium-automation/target/surefire-reports/testng-results.xml` (`2026-12-11T01:47:49 IST` to `01:49:48 IST`) and `reports/extent-reports/FixMyFlat_ExtentReport.html`:

- **Total Tests:** `6`
- **Passed:** `6` (`SEL-001` to `SEL-006`)
- **Failed:** `0`
- **Skipped:** `0`
- **Total Execution Time:** `118.842 s` (`118842 ms` in `testng-results.xml`)
- **Extent Report Location:** `reports/extent-reports/FixMyFlat_ExtentReport.html` (`12 pass-bg`, `0 fail-bg`, `0 skip-bg`)
- **TestNG Results XML:** `selenium-automation/target/surefire-reports/testng-results.xml` & `TEST-TestSuite.xml`

| Test Case ID | Test Method Name | Status | Method Time | Extent Total | Summary |
|---|---|---|---:|---:|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | **PASS** | `14.656 s` | `17.486 s` | Verified `Firebase Cloud Connected` banner, registered Resident account, signed out, signed back in with Email/Password, verified confirmation toast & Resident dashboard. |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | **PASS** | `3.388 s` | `5.836 s` | Verified Create Account locks signup to Resident (`[data-testid="signup-role-policy"]`), elevated role options blocked, 5 Resident nav items present, Manager/Technician views hidden. |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | **PASS** | `6.663 s` | `8.568 s` | Verified Spark photo upload unavailability notice & disabled `#file-photo-input`, cleared mandatory fields, verified 4 inline errors + toast, total request count unchanged. |
| `SEL-004` | `SEL_004_verifyMaintenanceRequestCreation` | **PASS** | `9.354 s` | `12.324 s` | Created unique Plumbing request, verified `#FMF-XXXX` on Resident dashboard, refreshed browser, confirmed Cloud Firestore persistence. |
| `SEL-005` | `SEL_005_verifyManagerTechnicianAssignment` | **PASS** | `20.474 s` | `22.713 s` | Prepared request as Resident, signed in as provisioned Facility Manager (`manager@greenwoodpalms.org`), located request, assigned Technician (`Rahul Verma`), verified `Assigned` status & technician display. |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | **PASS** | `32.707 s` | `36.621 s` | Prepared & assigned request as Manager, signed in as provisioned Technician (`rahul.verma@greenwoodpalms.org`), transitioned `Assigned` → `Accepted` → `In Progress` → `Completed`, refreshed browser, verified Cloud Firestore persistence. |

**Failure Details:** None (`0` failures, `0` skipped in the latest verified run). *(Note: `reports/screenshots/` contains older failure PNGs from earlier credential-setup debugging runs prior to database seeding.)*

---

## 3. Cypress (`CYP-001`)

Verified from `reports/cypress-reports/cypress-junit-cd01d7018a68502169c441292556ca91.xml` (`2026-12-10T20:16:57Z` / `2026-12-11T01:46:57 IST`):

- **Total Tests:** `1`
- **Passed:** `1` (`CYP-001`)
- **Failed:** `0`
- **Skipped:** `0`
- **Execution Time:** `31.722 s` (`31.753 s` JUnit suite total)
- **Failure Details:** None (`0` screenshots generated for this run)
- **JUnit XML Report Location:** `reports/cypress-reports/cypress-junit-cd01d7018a68502169c441292556ca91.xml`

| Test Case ID | Test Case Name | Status | Duration |
|---|---|---|---|
| `CYP-001` | `CYP-001: Verify Empty Maintenance Request Submission is rejected with validation messages` | **PASS** | `31.722 s` |

---

## 4. JMeter (Non-GUI Execution & Scope)

### Scope Limitation
All three JMeter plans target **only the 15 static HTML, CSS, and JS files** served from Firebase Hosting (`https://fixmyflat-76a9a.web.app/`): `/`, `/css/{style,animations,responsive}.css`, and 11 `/js/*.js` modules. They do **not** directly measure Cloud Firestore database throughput, Firestore read/write latency, or Firebase Authentication API performance.

All metrics below are taken directly from the `Total` row of `jmeter/results/{load,stress,spike}-report/statistics.json` (which counts HTTP sampler requests and excludes parent `TransactionController` rows).

| Plan ID | Profile | Samples | Errors | Avg (ms) | Median (ms) | Min (ms) | Max (ms) | P90 (ms) | P95 (ms) | Throughput | Result File & Dashboard |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **PERF-001 (Load)** | `10` users, `10 s` ramp, `60 s` | `1,048` | `0` (`0.00%`) | `24.33` | `13` | `5` | `405` | `66.0` | `93.0` | `17.626 req/s` | `jmeter/results/load-results.jtl` / `load-report/index.html` |
| **PERF-002 (Stress)** | `10 → 25 → 50 → 100` users (`15 s`/stage) | `4,402` | `0` (`0.00%`) | `33.79` | `17` | `4` | `348` | `84.0` | `104.0` | `73.828 req/s` | `jmeter/results/stress-results.jtl` / `stress-report/index.html` |
| **PERF-003 (Spike)** | `5 → 60` (`2 s` ramp) → `5` users (`15 s`/phase) | `2,718` | `0` (`0.00%`) | `43.24` | `27` | `4` | `320` | `103.0` | `123.0` | `60.898 req/s` | `jmeter/results/spike-results.jtl` / `spike-report/index.html` |

---

## 5. Jenkins

- **Jenkins Installation Status:** `jenkins-lts` installed (`/opt/homebrew/opt/jenkins-lts`).
- **Pipeline Implementation Status:** Complete declarative 8-stage `Jenkinsfile` (`Checkout`, `Environment Setup`, `Selenium Build`, `Selenium Automation`, `Cypress Automation`, `JMeter Performance Testing`, `Publish Reports and Artifacts`, `Final Build Status`) featuring cross-platform Java/Chrome/JMeter detection, `RUN_JMETER` boolean toggle, optional `USE_STAFF_CREDENTIALS` credential binding (`fmf-manager-creds`, `fmf-tech-creds`), JUnit `TEST-*.xml` & Cypress XML reporting, and report archiving. Shell blocks validated via `bash -n`.
- **Actual Build Status:** **Pending Verification** — implementation is complete, and no executed Jenkins build log artifact is archived in this repository.

---

## 6. Firestore Security Rules Verification

Role-based access control, privilege-escalation blocks, cross-user request/notification isolation, Spark `noCloudPhoto` rejection of Base64 payloads, and technician state-transition rules are implemented in `FixMyFlat-Software/firestore.rules` and backed by 6 security rules tests in `FixMyFlat-Software/tests/security/firestore.rules.test.mjs` (previously verified **6 / 6 Passed** via Firebase Firestore Emulator in `1685.1 ms`).

---

## 7. Problems Found & Fixes Summary

1. **Application Toast Overlap Defect (`BUG-001` — Open):** Top-right `.toast-item` overlaps CTA buttons (`#btn-open-raise-request`, `#btn-mgr-manage-all`) for ~3.4 s after login (`documentation/evidence/BUG-001_toast_click_intercepted.png`).
2. **Framework & Provisioning Improvements Verified Prior to Final Run:** Added `LoginPage.java` fail-fast Firebase Auth error checking and toast synchronization, gitignored `test-credentials.properties` support in `FixMyFlatTest.java`, and Admin SDK seeding (`scripts/seed-mock-data.js`) for Facility Manager and Technician custom-claim test accounts, enabling all **6 / 6** Selenium scenarios to pass.

---

## 8. Final Verification Summary

| Category | Status | Details |
|---|---|---|
| **Passed** | `SEL-001`–`SEL-006` (`6/6`), `CYP-001` (`1/1`), `PERF-001`–`PERF-003` (`3/3`), Security Rules (`6/6`) | All functional E2E tests (Resident, Manager, Technician) and JMeter HTTP static-asset tests passed with `0` failures and `0` skipped tests. |
| **Failed** | None (`0`) | No failing checks in latest verified reports. |
| **Implemented – Execution Pending** | Jenkins Pipeline (`Jenkinsfile`) | All 8 pipeline stages and artifact/JUnit publishers are implemented; CI controller execution remains pending verification. |

---

## 9. Remaining Limitations

1. **JMeter Scope:** Benchmarks measure Firebase Hosting static asset delivery only, not Cloud Firestore database throughput or Firebase Authentication API performance.
2. **Firebase Spark Plan:** Cloud Storage is excluded; persistent photo uploads are intentionally disabled and validated cleanly without attachments.
3. **Jenkins Execution Evidence:** Pipeline code is complete and validated statically; live Jenkins build output is pending manual/controller trigger.
