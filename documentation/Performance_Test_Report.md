# FixMyFlat – Performance Test Report

**Application Under Test (AUT):** `https://fixmyflat-76a9a.web.app/` (Firebase Hosting)  
**Performance Tool:** Apache JMeter `5.6.3` (Non-GUI Execution & HTML Dashboard)  
**Test Execution Date:** 2026-12-11  
**Canonical Results Location:** `jmeter/results/{load-report,stress-report,spike-report}/`

---

## 1. Scope & Architecture Distinction

FixMyFlat separates static delivery from runtime cloud data operations across three distinct layers:

1. **Static Website Delivery (Measured by these JMeter Plans):** Firebase Hosting serves the 15 static assets needed to boot the SPA (`index.html`, `css/style.css`, `css/animations.css`, `css/responsive.css`, and 11 JavaScript modules under `js/` — **15 HTTP GET requests per cycle**). JMeter measures CDN response time, throughput, HTTP `200 OK` status codes, and text assertions (`FixMyFlat`).
2. **Firebase Authentication (Not Tested by HTTP Samplers):** Email/Password sign-up, login, and ID token custom claims occur asynchronously from browser Web SDKs to Google Identity Toolkit endpoints.
3. **Cloud Firestore Database (Not Tested by HTTP Samplers):** Request creation, technician dispatch, and real-time listeners run over authenticated Firestore WebChannel streams gated by `firestore.rules`. These static HTTP JMeter plans make **no claims** regarding Firestore database throughput or latency.

> **Sample Count Clarification (HTML Dashboard vs. Raw JTL):**  
> All summary tables below use the **JMeter HTML Dashboard `Total` row** (`statistics.json`), which counts the actual **HTTP sampler requests** across those 15 static resources. Raw `.jtl` files also contain parent `TransactionController` records (`Load FixMyFlat Static App Assets`), which are excluded from dashboard HTTP request counts.

---

## 2. Executive Summary

| Test ID | Scenario | Virtual User Profile | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate | Status |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **PERF-001** | Load Test (`FixMyFlat_LoadTest.jmx`) | 10 users, 10s ramp-up, 60s duration | 1,034 | 31.93 | 14 | 5 / 691 | 74.0 | 102.5 | 17.39 req/s | 0.00% | Passed |
| **PERF-002** | Stress Test (`FixMyFlat_StressTest.jmx`) | 4 stages: 10 → 25 → 50 → 100 users | 4,125 | 62.22 | 37 | 4 / 1225 | 144.0 | 190.0 | 68.77 req/s | 0.00% | Passed |
| **PERF-003** | Spike Test (`FixMyFlat_SpikeTest.jmx`) | 3 phases: 5 → 60 (2s ramp) → 5 users | 2,491 | 72.00 | 46 | 4 / 604 | 165.8 | 218.0 | 56.14 req/s | 0.00% | Passed |

---

## 3. Detailed Test Results

### 3.1 PERF-001: Load Testing (`FixMyFlat_LoadTest.jmx`)
- **Configuration:** 10 concurrent threads, 10 s ramp-up, 60 s duration, Uniform Random Timer think time, 15 HTTP GET assets per cycle.
- **Dashboard Source:** `jmeter/results/load-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/load-results.jtl`
- **HTML Dashboard:** `jmeter/results/load-report/index.html`
- **Results:**
  - **Total HTTP Samples:** `1,034`
  - **Average Response Time:** `31.93 ms`
  - **Median Response Time:** `14 ms`
  - **Min / Max Response Time:** `5 ms` / `691 ms`
  - **90th / 95th Percentile:** `74.0 ms` / `102.5 ms`
  - **Throughput:** `17.39 requests/second`
  - **Error Rate:** `0.00%` (`0` errors)
- **Assessment:** Normal concurrent load of 10 users on Firebase Hosting completed cleanly with 0% HTTP errors and a 14 ms median response time.

### 3.2 PERF-002: Stress Testing (`FixMyFlat_StressTest.jmx`)
- **Configuration:** Sequential stepping across 4 Thread Groups (`10` → `25` → `50` → `100` virtual users, 5–10 s ramp-up, 15 s hold per stage).
- **Dashboard Source:** `jmeter/results/stress-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/stress-results.jtl`
- **HTML Dashboard:** `jmeter/results/stress-report/index.html`
- **Overall Totals:**
  - **Total HTTP Samples:** `4,125`
  - **Average Response Time:** `62.22 ms`
  - **Median Response Time:** `37 ms`
  - **Min / Max Response Time:** `4 ms` / `1225 ms`
  - **90th / 95th Percentile:** `144.0 ms` / `190.0 ms`
  - **Throughput:** `68.77 requests/second`
  - **Error Rate:** `0.00%` (`0` errors)
- **Per-Stage Breakdown (HTTP Samplers from `stress-results.jtl`):**

| Stage | Users | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Stage 1 | 10 | 281 | 40.51 | 24.0 | 5 / 251 | 106 | 121 | 19.55 req/s | 0.00% |
| Stage 2 | 25 | 675 | 58.58 | 35.0 | 5 / 256 | 139 | 195 | 46.18 req/s | 0.00% |
| Stage 3 | 50 | 1,075 | 56.99 | 42.0 | 5 / 424 | 117 | 160 | 73.60 req/s | 0.00% |
| Stage 4 | 100 | 2,094 | 68.99 | 40.0 | 4 / 1225 | 160 | 204 | 138.26 req/s | 0.00% |

- **Assessment:** Latency grew moderately from `40.51 ms` at 10 users to `68.99 ms` at 100 users while throughput scaled cleanly to `138.26 req/s` with `0.00%` errors.

### 3.3 PERF-003: Spike Testing (`FixMyFlat_SpikeTest.jmx`)
- **Configuration:** 3 sequential Thread Groups simulating Baseline (`5` users, 15 s) → Sudden Spike (`60` users, 2 s ramp-up, 15 s) → Recovery (`5` users, 15 s).
- **Dashboard Source:** `jmeter/results/spike-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/spike-results.jtl`
- **HTML Dashboard:** `jmeter/results/spike-report/index.html`
- **Overall Totals:**
  - **Total HTTP Samples:** `2,491`
  - **Average Response Time:** `72.00 ms`
  - **Median Response Time:** `46 ms`
  - **Min / Max Response Time:** `4 ms` / `604 ms`
  - **90th / 95th Percentile:** `165.8 ms` / `218.0 ms`
  - **Throughput:** `56.14 requests/second`
  - **Error Rate:** `0.00%` (`0` errors)
- **Per-Phase Breakdown (HTTP Samplers from `spike-results.jtl`):**

| Phase | Users | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Phase 1 (Baseline) | 5 | 146 | 36.85 | 14.0 | 5 / 403 | 93 | 106 | 9.99 req/s | 0.00% |
| Phase 2 (Spike) | 60 | 2,194 | 76.55 | 52.0 | 4 / 604 | 173 | 223 | 148.00 req/s | 0.00% |
| Phase 3 (Recovery) | 5 | 151 | 39.82 | 20.0 | 6 / 167 | 93 | 105 | 10.63 req/s | 0.00% |

- **Assessment:** During the 12x sudden user spike (`5 → 60` users in 2 s), throughput surged to `148.00 req/s` (`76.55 ms` avg) and recovered cleanly back to `39.82 ms` avg in Phase 3 with `0.00%` HTTP errors.

---

## 4. Conclusion

Across all three non-GUI JMeter executions against `https://fixmyflat-76a9a.web.app/` (`7,650` total HTTP requests combined across Load, Stress, and Spike runs), Firebase Hosting static resource delivery achieved **0.00% HTTP errors** under normal, stepped stress, and sudden spike traffic profiles.
