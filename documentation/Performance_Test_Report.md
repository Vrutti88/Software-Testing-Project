# FixMyFlat – Performance Test Report

**Application Under Test (AUT):** `https://fixmyflat-76a9a.web.app/` (Firebase Hosting)  
**Performance Tool:** Apache JMeter (Non-GUI Execution & HTML Dashboard)  
**Test Execution Date:** 2026-12-10  
**Canonical Results Location:** `jmeter/results/{load-report,stress-report,spike-report}/`

---

## 1. Scope & Architecture Distinction

FixMyFlat separates static delivery from runtime cloud data operations across three distinct layers:

1. **Static Website Delivery (Measured by these JMeter Plans):** Firebase Hosting serves the 15 static assets needed to boot the SPA (`index.html`, `css/style.css`, `css/animations.css`, `css/responsive.css`, and 11 JavaScript modules under `js/` — **15 HTTP GET requests per cycle**). JMeter measures CDN response time, throughput, HTTP `200 OK` status codes, and text assertions (`FixMyFlat`).
2. **Firebase Authentication (Not Tested by HTTP Samplers):** Email/Password sign-up, login, and ID token custom claims occur asynchronously from browser Web SDKs to Google Identity Toolkit endpoints.
3. **Cloud Firestore Database (Not Tested by HTTP Samplers):** Request creation, technician dispatch, and real-time listeners run over authenticated Firestore WebChannel streams gated by `firestore.rules`. These static HTTP JMeter plans make **no claims** regarding Firestore database throughput or latency.

> **Sample Count Clarification (HTML Dashboard vs. Raw JTL):**  
> All summary tables below use the **JMeter HTML Dashboard `Total` row** (`statistics.json`), which counts the actual **HTTP sampler requests** across those 15 static resources. Raw `.jtl` files also contain parent `TransactionController` records (`Load FixMyFlat Static App Assets`), which are intentionally excluded from the HTTP sample counts in the dashboard `Total` row.

---

## 2. Executive Summary

| Test ID | Scenario | Virtual User Profile | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate | Status |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **PERF-001** | Load Test (`FixMyFlat_LoadTest.jmx`) | 10 users, 10s ramp-up, 60s duration | 729 | 250.4 | 61 | 5 / 3048 | 667.0 | 1072.0 | 12.36 req/s | 0.00% | Passed |
| **PERF-002** | Stress Test (`FixMyFlat_StressTest.jmx`) | 4 stages: 10 → 25 → 50 → 100 users | 3,411 | 182.8 | 35 | 4 / 12026 | 202.0 | 743.8 | 49.55 req/s | 0.00% | Passed |
| **PERF-003** | Spike Test (`FixMyFlat_SpikeTest.jmx`) | 3 phases: 5 → 60 (2s ramp) → 5 users | 2,679 | 46.65 | 30 | 4 / 429 | 108.0 | 136.0 | 60.62 req/s | 0.00% | Passed |

---

## 3. Detailed Test Results

### 3.1 PERF-001: Load Testing (`FixMyFlat_LoadTest.jmx`)
- **Configuration:** 10 concurrent threads, 10 s ramp-up, 60 s duration, Uniform Random Timer think time, 15 HTTP GET assets per cycle.
- **Dashboard Source:** `jmeter/results/load-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/load-results.jtl`
- **HTML Dashboard:** `jmeter/results/load-report/index.html`
- **Results:**
  - **Total HTTP Samples:** `729`
  - **Average Response Time:** `250.4 ms`
  - **Median Response Time:** `61 ms`
  - **Min / Max Response Time:** `5 ms` / `3048 ms`
  - **90th / 95th Percentile:** `667.0 ms` / `1072.0 ms`
  - **Throughput:** `12.36 requests/second`
  - **Error Rate:** `0.00%` (`0` errors)
- **Assessment:** Normal concurrent load of 10 users on Firebase Hosting completed with 0% HTTP errors and a 61 ms median latency.

### 3.2 PERF-002: Stress Testing (`FixMyFlat_StressTest.jmx`)
- **Configuration:** Sequential stepping across 4 Thread Groups (`10` → `25` → `50` → `100` virtual users, 5 s ramp-up, 15 s hold per stage).
- **Dashboard Source:** `jmeter/results/stress-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/stress-results.jtl`
- **HTML Dashboard:** `jmeter/results/stress-report/index.html`
- **Overall Totals:**
  - **Total HTTP Samples:** `3,411`
  - **Average Response Time:** `182.8 ms`
  - **Median Response Time:** `35 ms`
  - **Min / Max Response Time:** `4 ms` / `12026 ms`
  - **90th / 95th Percentile:** `202.0 ms` / `743.8 ms`
  - **Throughput:** `49.55 requests/second`
  - **Error Rate:** `0.00%` (`0` errors)
- **Per-Stage Breakdown (HTTP Samplers from `stress-results.jtl`):**

| Stage | Users | HTTP Samples | Avg (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Stage 1 | 10 | 41 | 3411.29 | 138 / 12026 | 5448 | 7016 | 2.32 req/s | 0.00% |
| Stage 2 | 25 | 302 | 780.32 | 17 / 7502 | 1747 | 2363 | 16.24 req/s | 0.00% |
| Stage 3 | 50 | 890 | 150.22 | 4 / 8071 | 106 | 208 | 53.80 req/s | 0.00% |
| Stage 4 | 100 | 2178 | 52.49 | 5 / 1067 | 129 | 160 | 147.39 req/s | 0.00% |

- **Assessment:** Stage 1 saw initial cold TLS/edge handshake latency (`3411.29 ms` avg), after which Firebase Hosting edge caching stabilized cleanly as throughput scaled to `147.39 req/s` at 100 users (`52.49 ms` avg) with `0.00%` errors.

### 3.3 PERF-003: Spike Testing (`FixMyFlat_SpikeTest.jmx`)
- **Configuration:** 3 sequential Thread Groups simulating Baseline (`5` users, 15 s) → Sudden Spike (`60` users, 2 s ramp-up, 15 s) → Recovery (`5` users, 15 s).
- **Dashboard Source:** `jmeter/results/spike-report/statistics.json` (`Total` row)
- **Raw JTL:** `jmeter/results/spike-results.jtl`
- **HTML Dashboard:** `jmeter/results/spike-report/index.html`
- **Overall Totals:**
  - **Total HTTP Samples:** `2,679`
  - **Average Response Time:** `46.65 ms`
  - **Median Response Time:** `30 ms`
  - **Min / Max Response Time:** `4 ms` / `429 ms`
  - **90th / 95th Percentile:** `108.0 ms` / `136.0 ms`
  - **Throughput:** `60.62 requests/second`
  - **Error Rate:** `0.00%` (`0` errors)
- **Per-Phase Breakdown (HTTP Samplers from `spike-results.jtl`):**

| Phase | Users | HTTP Samples | Avg (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput | Error Rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Phase 1 (Baseline) | 5 | 141 | 44.72 | 5 / 305 | 114 | 186 | 9.81 req/s | 0.00% |
| Phase 2 (Spike) | 60 | 2388 | 46.80 | 4 / 357 | 107 | 133 | 161.48 req/s | 0.00% |
| Phase 3 (Recovery) | 5 | 150 | 46.21 | 5 / 429 | 104 | 115 | 10.48 req/s | 0.00% |

- **Assessment:** During the 12x sudden user spike (5 → 60 users in 2 s), throughput surged to `161.48 req/s` while average latency remained rock-steady (`44.72 ms` → `46.80 ms` → `46.21 ms`) with `0.00%` HTTP errors.

---

## 4. Conclusion

Across all three non-GUI JMeter executions against `https://fixmyflat-76a9a.web.app/` (`6,819` total HTTP requests combined across Load, Stress, and Spike runs), Firebase Hosting static resource delivery achieved **0.00% HTTP errors** under normal, stepped stress, and sudden spike traffic profiles.
