# FixMyFlat — Performance Test Report (Apache JMeter)

**Target Host:** `https://fixmyflat-software.vercel.app/`  
**JMX Directory:** `jmeter/`  
**Execution Status:** Implemented — Not Executed Locally (Blocked by Host Disk Capacity: 147–189 MiB free prevented installing Apache JMeter `5.6.3`)

---

## 1. Architectural Scope & Important Disclaimer

FixMyFlat is a **client-side static web application** (HTML5, CSS3, Vanilla JavaScript, and browser `localStorage`) deployed on Vercel without a backend application server or database.

Accordingly, all three JMeter test plans accurately target **static HTTP GET resources** served by Vercel:
- `/` (`index.html`, verified with `FixMyFlat` body assertion)
- `/css/style.css`, `/css/animations.css`, `/css/responsive.css`
- `/js/mock-data.js`, `/js/state.js`, `/js/components.js`, `/js/resident.js`, `/js/technician.js`, `/js/manager.js`, `/js/committee.js`, `/js/navigation.js`, `/js/app.js`

**Important:** These JMeter scenarios evaluate **static website HTTP/CDN delivery performance** (latency, throughput, and HTTP 200 reliability). They do **not** test backend API processing, database transactions, or client-side `localStorage` mutations (which execute strictly in the browser).

---

## 2. Implemented JMeter Test Plans

### PERF-001: Load Testing (`jmeter/FixMyFlat_LoadTest.jmx`)
- **Objective:** Measure response time, throughput, and error percentage under normal steady concurrent traffic.
- **Configuration (Configurable via `-J` flags):**
  - Virtual Users (`load_threads`): `10`
  - Ramp-Up (`load_rampup`): `10` seconds
  - Duration (`load_duration`): `60` seconds
  - Think Time: `500 ms` per iteration
- **Components:** `HTTP Request Defaults`, `HTTP Header Manager`, `HTTP Cache Manager`, `HTTP Cookie Manager`, `Global HTTP 200 Response Assertion`, HTML body assertion on `/`, `Summary Report`, and `Aggregate Report`.
- **Execution Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_LoadTest.jmx -l jmeter/results/load-results.jtl -e -o jmeter/results/load-report
  ```

### PERF-002: Stress Testing (`jmeter/FixMyFlat_StressTest.jmx`)
- **Objective:** Evaluate response degradation and error rate as concurrent user load increases across sequential stepped stages (`serialize_threadgroups = true`).
- **User Profile:**
  - Stage 1: `10` virtual users (`5s` ramp-up, `15s` duration)
  - Stage 2: `25` virtual users (`5s` ramp-up, `15s` duration)
  - Stage 3: `50` virtual users (`10s` ramp-up, `15s` duration)
  - Stage 4: `100` virtual users (`10s` ramp-up, `15s` duration)
- **Execution Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_StressTest.jmx -l jmeter/results/stress-results.jtl -e -o jmeter/results/stress-report
  ```

### PERF-003: Spike Testing (`jmeter/FixMyFlat_SpikeTest.jmx`)
- **Objective:** Evaluate latency, error rate, and recovery behavior when traffic surges suddenly and drops back to baseline.
- **Traffic Profile (`serialize_threadgroups = true`):**
  - Phase 1 (Baseline): `5` virtual users (`5s` ramp-up, `15s` duration)
  - Phase 2 (Spike): `60` virtual users (`2s` sharp ramp-up, `15s` duration)
  - Phase 3 (Recovery): `5` virtual users (`3s` ramp-up, `15s` duration)
- **Execution Command:**
  ```bash
  jmeter -n -t jmeter/FixMyFlat_SpikeTest.jmx -l jmeter/results/spike-results.jtl -e -o jmeter/results/spike-report
  ```

---

## 3. Observed Metrics Status

Because Apache JMeter `5.6.3` could not be installed on the host machine due to disk exhaustion (`147–189 MiB` available), **no performance test metrics are fabricated here**.

| Test Plan | Target Host | Status | Average RT (ms) | Min / Max RT (ms) | Throughput (req/s) | Error % | Output Directory |
|---|---|---|---|---|---|---|---|
| **PERF-001 (Load)** | `fixmyflat-software.vercel.app` | Not Executed (Disk Space) | Pending Execution | Pending Execution | Pending Execution | Pending Execution | `jmeter/results/load-report/` |
| **PERF-002 (Stress)** | `fixmyflat-software.vercel.app` | Not Executed (Disk Space) | Pending Execution | Pending Execution | Pending Execution | Pending Execution | `jmeter/results/stress-report/` |
| **PERF-003 (Spike)** | `fixmyflat-software.vercel.app` | Not Executed (Disk Space) | Pending Execution | Pending Execution | Pending Execution | Pending Execution | `jmeter/results/spike-report/` |

Once Apache JMeter is available (after freeing ≥ 2 GB disk space or via Jenkins CI), run the three commands above to generate raw `.jtl` logs and full HTML Dashboards.
