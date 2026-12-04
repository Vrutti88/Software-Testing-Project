# FixMyFlat — Performance Test Report (Apache JMeter)

**Application Under Test:** FixMyFlat (Static Frontend hosted on Vercel)  
**Target Host:** `https://fixmyflat-software.vercel.app/`  
**Test Plans Directory:** `jmeter/`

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

## 2. Test Plan Configurations

### PERF-001: Load Testing (`jmeter/FixMyFlat_LoadTest.jmx`)
- **Objective:** Measure static asset response time, throughput, and error rate under normal concurrent traffic.
- **Default Configuration (Configurable via `-J`):**
  - Virtual Users (`load_threads`): `10`
  - Ramp-Up Period (`load_rampup`): `10` seconds
  - Duration (`load_duration`): `60` seconds
  - Think Time: `500` ms between page loads
- **CLI Execution Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
  ```

### PERF-002: Stress Testing (`jmeter/FixMyFlat_StressTest.jmx`)
- **Objective:** Evaluate response time degradation and error thresholds across stepped concurrency levels using sequential Thread Groups (`serialize_threadgroups=true`).
- **Default Stepped User Profile (Configurable via `-J`):**
  - Stage 1: `10` virtual users (ramp-up `5s`, duration `15s`)
  - Stage 2: `25` virtual users (ramp-up `5s`, duration `15s`)
  - Stage 3: `50` virtual users (ramp-up `10s`, duration `15s`)
  - Stage 4: `100` virtual users (ramp-up `10s`, duration `15s`)
- **CLI Execution Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
  ```

### PERF-003: Spike Testing (`jmeter/FixMyFlat_SpikeTest.jmx`)
- **Objective:** Evaluate how Vercel static hosting responds to a sudden traffic surge and whether latency returns to baseline afterward.
- **Default Spike Profile (Configurable via `-J`):**
  - Phase 1 (Baseline): `5` virtual users (ramp-up `5s`, duration `15s`)
  - Phase 2 (Sudden Spike): `60` virtual users (sharp ramp-up `2s`, duration `15s`)
  - Phase 3 (Recovery): `5` virtual users (ramp-up `3s`, duration `15s`)
- **CLI Execution Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
  ```

---

## 3. Execution Status & Observed Metrics

| Scenario ID | JMX File | Execution Status | Avg Response Time | Min / Max | Throughput | Error % |
|---|---|---|---:|---:|---:|---:|
| `PERF-001` | `jmeter/FixMyFlat_LoadTest.jmx` | **Not Executed (Blocked)** | N/A | N/A | N/A | N/A |
| `PERF-002` | `jmeter/FixMyFlat_StressTest.jmx` | **Not Executed (Blocked)** | N/A | N/A | N/A | N/A |
| `PERF-003` | `jmeter/FixMyFlat_SpikeTest.jmx` | **Not Executed (Blocked)** | N/A | N/A | N/A | N/A |

### Blocking Reason
Apache JMeter (`jmeter 5.6.3`) was not pre-installed on the evaluation machine, and installing it via `brew install jmeter` failed because `/System/Volumes/Data` had only **147–189 MiB** of free disk space (`curl: (23) Failure writing output to destination`).  
Once >= 1 GB of disk space is freed (or executed on a CI agent with JMeter installed), running the three commands above will populate `.jtl` files and generate the JMeter HTML Dashboards in `jmeter/results/load-report/`, `jmeter/results/stress-report/`, and `jmeter/results/spike-report/`.
