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
| **Selenium WebDriver + TestNG (POM)** | 6 (`SEL-001`–`SEL-006`) | 6 | 6 | 0 | 0 | `reports/extent-reports/FixMyFlat_ExtentReport.html` & `testng-results.xml` |
| **Cypress (JavaScript)** | 1 (`CYP-001`) | 1 | 1 | 0 | 0 | `reports/cypress-reports/cypress-junit-cd01d7018a68502169c441292556ca91.xml` |
| **Apache JMeter** | 3 (`PERF-001`–`PERF-003`) | 3 | 3 | 0 | 0 | `jmeter/results/*-report/index.html` |
| **Firestore Security Rules (`node --test`)** | 6 | 6 | 6 | 0 | 0 | `FixMyFlat-Software/tests/security/firestore.rules.test.mjs` |
| **Total** | **16** | **16** | **16** | **0** | **0** | — |

---

## 2. Selenium Automation Results (`6 Passed, 0 Failed, 0 Skipped — 118.842 s`)

Verified from `selenium-automation/target/surefire-reports/testng-results.xml` and `reports/extent-reports/FixMyFlat_ExtentReport.html`:

| Test Case ID | Test Method | Description | Method Duration | Status | Notes |
|---|---|---|---:|---|---|
| `SEL-001` | `SEL_001_verifyUserLogin` | Verify Firebase Email/Password Sign In | `14.656 s` | **PASS** | Registered Resident, signed out, signed in (`Signed in as ...` toast verified), confirmed `Firebase Cloud Connected` banner & Resident dashboard |
| `SEL-002` | `SEL_002_verifyResidentRoleSelection` | Verify Resident role lock & dashboard isolation | `3.388 s` | **PASS** | Verified Create Account restricts public signup to Resident (`[data-testid="signup-role-policy"]`), elevated role cards absent, 5 Resident nav items visible |
| `SEL-003` | `SEL_003_verifyEmptyMaintenanceRequestSubmission` | Verify empty form validation & Spark photo notice | `6.663 s` | **PASS** | Verified disabled Spark photo input (`#file-photo-input`), all 4 inline errors + toast, total request count unchanged |
| `SEL-004` | `SEL_004_verifyMaintenanceRequestCreation` | Verify request creation & Cloud Firestore persistence | `9.354 s` | **PASS** | Created unique Plumbing request without photo; verified Cloud Firestore persistence across browser refresh |
| `SEL-005` | `SEL_005_verifyManagerTechnicianAssignment` | Verify Manager assigns Technician | `20.474 s` | **PASS** | Signed in as provisioned Facility Manager (`manager@greenwoodpalms.org`), assigned Rahul Verma (`TECH-1`), verified `Assigned` status & technician display |
| `SEL-006` | `SEL_006_verifyTechnicianStatusUpdate` | Verify Technician status update & persistence | `32.707 s` | **PASS** | Assigned request as Manager, signed in as provisioned Technician (`rahul.verma@greenwoodpalms.org`), progressed `Assigned -> Accepted -> In Progress -> Completed`, refreshed, confirmed Cloud Firestore persistence |

---

## 3. Cypress E2E Results (`1 Passed, 0 Failed, 0 Skipped — 31.722 s`)

Verified from `reports/cypress-reports/cypress-junit-cd01d7018a68502169c441292556ca91.xml`:
- **Spec:** `cypress/e2e/maintenance-request.cy.js` (`CYP-001`)
- **Verified Assertions:** Registers Resident via Firebase Auth, waits for `__fmfCloudReady`, confirms disabled Spark photo input (`#file-photo-input`), clears mandatory fields, submits empty form, confirms all 4 inline errors + warning toast + no success card, and confirms total request count remains unchanged (`1/1` passed in `31.722 s`).

---

## 4. JMeter Performance Testing Results (`PERF-001` to `PERF-003`)

Executed via Apache JMeter `5.6.3` in non-GUI mode against `https://fixmyflat-76a9a.web.app/`. These tests measure **Firebase Hosting static HTTP asset delivery** only — not Cloud Firestore database throughput, read/write latency, or Firebase Authentication API performance.

| Scenario | Profile | Samples | Errors | Avg (ms) | Median (ms) | Min / Max (ms) | P90 / P95 (ms) | Throughput |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `PERF-001` Load Test | 10 users, 10s ramp, 60s | 1,048 | 0 (0.00%) | 24.33 | 13 | 5 / 405 | 66.0 / 93.0 | 17.626 req/s |
| `PERF-002` Stress Test | 10 → 25 → 50 → 100 users | 4,402 | 0 (0.00%) | 33.79 | 17 | 4 / 348 | 84.0 / 104.0 | 73.828 req/s |
| `PERF-003` Spike Test | 5 → 60 (2s ramp) → 5 users | 2,718 | 0 (0.00%) | 43.24 | 27 | 4 / 320 | 103.0 / 123.0 | 60.898 req/s |

See `documentation/Performance_Test_Report.md` for per-stage and per-phase metrics.

---

## 5. Firestore Security Rules Verification (`6 / 6 Passed`)

Verified in `FixMyFlat-Software/tests/security/firestore.rules.test.mjs` against the Firebase Firestore Emulator (`1685.1 ms`): validates unauthenticated denial, Resident anti-escalation rules, Base64/cloud photo blocking (`noCloudPhoto`), cross-resident read isolation, Technician status transition enforcement, Manager dispatch/technician-directory access, and notification isolation.

---

## 6. Jenkins CI/CD Pipeline Status

- **Implementation:** Complete declarative 8-stage `Jenkinsfile` (`Checkout`, `Environment Setup`, `Selenium Build`, `Selenium Automation`, `Cypress Automation`, `JMeter Performance Testing`, `Publish Reports and Artifacts`, `Final Build Status`), featuring portable Linux/macOS tool paths, `RUN_JMETER` parameter, optional `USE_STAFF_CREDENTIALS` bindings, and JUnit/artifact archiving.
- **Execution Status:** **Implemented – Execution Pending Verification** (no executed Jenkins controller build log is archived in this repository).
