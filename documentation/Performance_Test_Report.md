# FixMyFlat — Performance Test Report (Apache JMeter)

**Application Under Test:** FixMyFlat (Static Frontend hosted on Vercel)  
**Target Host:** `https://fixmyflat-software.vercel.app/`  
**JMeter Version:** Apache JMeter `5.6.3` (Non-GUI CLI execution)  
**Test Plans Directory:** `jmeter/`  
**HTML Dashboards:** `jmeter/results/` and `reports/jmeter-reports/`

---

## 1. Scope & Architectural Disclaimer

> [!IMPORTANT]
> FixMyFlat is built with **HTML5, CSS3, Vanilla JavaScript, and browser `localStorage`** without a backend application server or database.  
> Therefore, these JMeter scenarios evaluate **static website HTTP delivery and Vercel CDN/edge performance** (HTML, CSS, and JavaScript files) — **not** backend API processing, database query latency, or concurrent maintenance request transactions (which occur solely inside each user's browser `localStorage`).

### Target HTTP Resources Inspected from `index.html`
Every JMeter test plan executes HTTP `GET` requests against the 13 actual Vercel-hosted static resources:

1. `/` (`index.html`) — includes Response Assertion checking HTTP `200` and body text `FixMyFlat`
2. `/css/style.css`
3. `/css/animations.css`
4. `/css/responsive.css`
5. `/js/mock-data.js`
6. `/js/state.js`
7. `/js/components.js`
8. `/js/resident.js`
9. `/js/technician.js`
10. `/js/manager.js`
11. `/js/committee.js`
12. `/js/navigation.js`
13. `/js/app.js`

All plans include `HTTP Request Defaults`, `HTTP Header Manager`, `HTTP Cache Manager`, `HTTP Cookie Manager`, global `HTTP 200` Response Assertion, `Constant Timer` think time, `Summary Report`, and `Aggregate Report`.

---

## 2. Executive Summary of Observed Results

| Scenario ID | JMX File | Status | HTTP Samples | Avg (ms) | Median (ms) | Min / Max (ms) | 90th Pct (ms) | Throughput (req/s) | Error % |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| **PERF-001** | `FixMyFlat_LoadTest.jmx` | **PASS** | 921 | 94.90 | 62.0 | 9 / 1196 | 187.0 | 15.53 | 0.00% |
| **PERF-002** | `FixMyFlat_StressTest.jmx` | **PASS** | 4,030 | 77.05 | 32.0 | 8 / 2147 | 165.0 | 67.64 | 0.00% |
| **PERF-003** | `FixMyFlat_SpikeTest.jmx` | **PASS** | 2,627 | 53.71 | 25.0 | 7 / 985 | 123.0 | 58.89 | 0.00% |

*(Note: Individual HTTP sampler metrics above match the `Total` row in each generated `statistics.json`; `TransactionController` full-bundle totals are also recorded in the HTML dashboards.)*

---

## 3. Detailed Scenario Analysis

### PERF-001: Load Testing (`jmeter/FixMyFlat_LoadTest.jmx`)
- **Configuration:** `10` virtual users, `10s` ramp-up, `60s` duration, `500 ms` think time.
- **CLI Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
  ```
- **Observed Results:**
  - Total HTTP Requests: `921` (`66` full asset bundle iterations, mean full-bundle time `1292.52 ms`)
  - Average Response Time: `94.90 ms` (Min: `9 ms`, Max: `1196 ms`, 90th pct: `187 ms`, 95th pct: `287.7 ms`)
  - Throughput: `15.53 req/sec` (`83.35 KB/s` received)
  - Error Rate: `0.00%` (`0` errors)
- **Conclusion:** Under steady 10-user concurrent traffic, Vercel static asset delivery is fast and completely error-free.

### PERF-002: Stress Testing (`jmeter/FixMyFlat_StressTest.jmx`)
- **Configuration:** Sequential stepped concurrency across 4 stages (`15s` per stage, `400 ms` think time): `10` → `25` → `50` → `100` virtual users.
- **CLI Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
  ```
- **Per-Stage Observed Breakdown (HTTP Samplers):**

| Stress Stage | Virtual Users | HTTP Samples | Avg (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput (req/s) | Error % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Stage 1 | 10 | 275 | 53.49 | 10 / 824 | 106 | 181 | 19.04 | 0.00% |
| Stage 2 | 25 | 697 | 42.98 | 8 / 320 | 105 | 135 | 47.86 | 0.00% |
| Stage 3 | 50 | 1,119 | 39.04 | 8 / 253 | 98 | 116 | 76.85 | 0.00% |
| Stage 4 | 100 | 1,939 | 114.57 | 8 / 2147 | 233 | 446 | 131.25 | 0.00% |

- **Observations & Degradation Analysis:**
  - From `10` to `50` concurrent users, average response time remained steady (`39–53 ms`) with warm TCP/TLS connections and CDN edge caching.
  - At **`100` concurrent users (Stage 4)**, average latency nearly **tripled** (`39.04 ms` → `114.57 ms`) and max latency spiked to `2147 ms` (`95th pct: 446 ms`), demonstrating connection/concurrency pressure at higher client thread counts while still maintaining **`0.00%` HTTP errors**.

### PERF-003: Spike Testing (`jmeter/FixMyFlat_SpikeTest.jmx`)
- **Configuration:** Sequential 3-phase traffic profile (`15s` per phase): Baseline (`5` users, `5s` ramp) → Sudden Spike (`60` users, `2s` sharp ramp) → Recovery (`5` users, `3s` ramp).
- **CLI Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
  ```
- **Per-Phase Observed Breakdown (HTTP Samplers):**

| Spike Phase | Virtual Users | HTTP Samples | Avg (ms) | Min / Max (ms) | 90th Pct (ms) | 95th Pct (ms) | Throughput (req/s) | Error % |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Phase 1: Baseline | 5 | 141 | 48.41 | 8 / 248 | 105 | 144 | 9.72 | 0.00% |
| Phase 2: Sudden Surge | 60 (2s ramp) | 2,335 | 54.30 | 7 / 985 | 123 | 183 | 158.72 | 0.00% |
| Phase 3: Recovery | 5 | 151 | 49.66 | 8 / 324 | 114 | 187 | 10.29 | 0.00% |

- **Observations & Recovery Analysis:**
  - During the sudden 12× jump from `5` to `60` users over 2 seconds, throughput scaled to `158.72 req/s` with only a modest average latency increase (`48.41 ms` → `54.30 ms`, max `985 ms`) and `0.00%` errors.
  - Once traffic dropped back to `5` users in Phase 3, average latency returned immediately to baseline (`49.66 ms`), confirming clean recovery.
