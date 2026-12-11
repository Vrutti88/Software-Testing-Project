# FixMyFlat – Performance Test Report

**Application Under Test (AUT):** `https://fixmyflat-76a9a.web.app/` (Firebase Hosting)  
**Performance Tool:** Apache JMeter `5.6.3` (Non-GUI Execution & HTML Dashboard)  
**Test Execution Date:** 2026-12-11  
**Canonical Results Location:** `jmeter/results/{load-report,stress-report,spike-report}/`

---

## 1. Scope & Architecture Distinction

FixMyFlat separates static delivery from runtime cloud operations across three distinct layers:

1. **Static Website Delivery (Measured by these JMeter Plans):** Firebase Hosting serves the 15 static assets needed to boot the application (`index.html`, `css/style.css`, `css/animations.css`, `css/responsive.css`, and 11 JavaScript modules under `js/` — **15 HTTP GET requests per cycle**). JMeter measures CDN response times, throughput, HTTP `200 OK` status codes, and text assertions (`FixMyFlat`).
2. **Firebase Authentication APIs (Not Measured by JMeter Plans):** Email/Password sign-up, login, and ID token custom claims are called by browser Web SDKs against Google Identity Toolkit endpoints rather than these static hosting samplers.
3. **Cloud Firestore Database Throughput & Read/Write Performance (Not Measured by JMeter Plans):** Maintenance request writes, technician assignments, and status listeners run over authenticated Firestore WebChannel streams gated by `firestore.rules`. These JMeter plans do **not** directly measure Firestore database throughput or read/write performance.

> **Sample Count Clarification (HTML Dashboard vs. Raw JTL):**  
> All summary tables below use the **JMeter HTML Dashboard `Total` row** (`statistics.json`), which counts the actual **HTTP sampler requests** across those 15 static resources. Raw `.jtl` files also contain parent `TransactionController` records (`Load FixMyFlat Static App Assets`), which are excluded from dashboard HTTP request counts.

---

## 2. Executive Summary

| Test ID | Scenario | Virtual User Profile | Samples | Errors | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Status |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **PERF-001** | Load Test (`FixMyFlat_LoadTest.jmx`) | 10 users, 10s ramp-up, 60s duration | 1,048 | 0 (0.00%) | 24.33 | 13 | 5 / 405 | 66.0 | 93.0 | 17.626 req/s | Passed |
| **PERF-002** | Stress Test (`FixMyFlat_StressTest.jmx`) | 4 stages: 10 → 25 → 50 → 100 users | 4,402 | 0 (0.00%) | 33.79 | 17 | 4 / 348 | 84.0 | 104.0 | 73.828 req/s | Passed |
| **PERF-003** | Spike Test (`FixMyFlat_SpikeTest.jmx`) | 3 phases: 5 → 60 (2s ramp) → 5 users | 2,718 | 0 (0.00%) | 43.24 | 27 | 4 / 320 | 103.0 | 123.0 | 60.898 req/s | Passed |

---

## 3. Detailed Test Results

### 3.1 PERF-001: Load Testing (`FixMyFlat_LoadTest.jmx`)
- **Configuration:** 10 concurrent threads, 10 s ramp-up, 60 s duration, Uniform Random Timer think time, 15 HTTP GET assets per cycle.
- **Dashboard Source:** `jmeter/results/load-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/load-results.jtl`
- **HTML Dashboard:** `jmeter/results/load-report/index.html`
- **Results:**
  - **Total HTTP Samples:** `1,048`
  - **Error Count / Error Rate:** `0` (`0.00%`)
  - **Average Response Time:** `24.33 ms`
  - **Median Response Time:** `13 ms`
  - **Min / Max Response Time:** `5 ms` / `405 ms`
  - **90th / 95th Percentile:** `66.0 ms` / `93.0 ms`
  - **Throughput:** `17.626 requests/second`
- **Assessment:** Normal concurrent load of 10 users on Firebase Hosting completed with 0% HTTP errors and a 13 ms median response time.

### 3.2 PERF-002: Stress Testing (`FixMyFlat_StressTest.jmx`)
- **Configuration:** Sequential stepping across 4 Thread Groups (`10` → `25` → `50` → `100` virtual users, 5–10 s ramp-up, 15 s hold per stage).
- **Dashboard Source:** `jmeter/results/stress-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/stress-results.jtl`
- **HTML Dashboard:** `jmeter/results/stress-report/index.html`
- **Overall Totals:**
  - **Total HTTP Samples:** `4,402`
  - **Error Count / Error Rate:** `0` (`0.00%`)
  - **Average Response Time:** `33.79 ms`
  - **Median Response Time:** `17 ms`
  - **Min / Max Response Time:** `4 ms` / `348 ms`
  - **90th / 95th Percentile:** `84.0 ms` / `104.0 ms`
  - **Throughput:** `73.828 requests/second`
- **Per-Stage Breakdown (HTTP Samplers from `stress-results.jtl`):**

| Stage | Users | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Stage 1 | 10 | 291 | 33.79 | 17.0 | 5 / 267 | 88 | 103 | 19.97 req/s | 0.00% |
| Stage 2 | 25 | 697 | 46.11 | 17.0 | 5 / 348 | 112 | 176 | 47.53 req/s | 0.00% |
| Stage 3 | 50 | 1,127 | 35.74 | 20.0 | 4 / 256 | 91 | 103 | 77.14 req/s | 0.00% |
| Stage 4 | 100 | 2,287 | 29.07 | 16.0 | 4 / 254 | 73 | 88 | 157.13 req/s | 0.00% |

- **Assessment:** Across stepped concurrency up to 100 virtual users, Firebase Hosting CDN edge caching kept average response times under `47 ms` per stage (`29.07 ms` at 100 users) and scaled throughput cleanly to `157.13 req/s` with `0.00%` HTTP errors.

### 3.3 PERF-003: Spike Testing (`FixMyFlat_SpikeTest.jmx`)
- **Configuration:** 3 sequential Thread Groups simulating Baseline (`5` users, 15 s) → Sudden Spike (`60` users, 2 s ramp-up, 15 s) → Recovery (`5` users, 15 s).
- **Dashboard Source:** `jmeter/results/spike-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/spike-results.jtl`
- **HTML Dashboard:** `jmeter/results/spike-report/index.html`
- **Overall Totals:**
  - **Total HTTP Samples:** `2,718`
  - **Error Count / Error Rate:** `0` (`0.00%`)
  - **Average Response Time:** `43.24 ms`
  - **Median Response Time:** `27 ms`
  - **Min / Max Response Time:** `4 ms` / `320 ms`
  - **90th / 95th Percentile:** `103.0 ms` / `123.0 ms`
  - **Throughput:** `60.898 requests/second`
- **Per-Phase Breakdown (HTTP Samplers from `spike-results.jtl`):**

| Phase | Users | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Phase 1 (Baseline) | 5 | 145 | 37.08 | 17.0 | 6 / 320 | 85 | 103 | 9.99 req/s | 0.00% |
| Phase 2 (Spike) | 60 | 2,417 | 44.11 | 29.0 | 4 / 195 | 103 | 126 | 163.30 req/s | 0.00% |
| Phase 3 (Recovery) | 5 | 156 | 35.57 | 13.0 | 5 / 216 | 101 | 113 | 10.69 req/s | 0.00% |

- **Assessment:** During the 12x sudden user spike (`5 → 60` users in 2 s), throughput surged to `163.30 req/s` (`44.11 ms` avg) and returned cleanly to `35.57 ms` avg during recovery with `0.00%` HTTP errors.

---

## 4. Conclusion

Across all three non-GUI JMeter executions against `https://fixmyflat-76a9a.web.app/` (`8,168` total HTTP requests combined across Load, Stress, and Spike runs), Firebase Hosting static resource delivery achieved **0.00% HTTP errors** under normal, stepped stress, and sudden spike traffic profiles.
