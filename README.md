# Enterprise QA Engineering & Automation Suite

[![Playwright Tests](https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite/actions/workflows/playwright.yml/badge.svg)](https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite/actions/workflows/playwright.yml)
[![Playwright](https://img.shields.io/badge/Playwright-Enabled-45ba4b?logo=playwright)](https://playwright.dev/)
[![Apache JMeter](https://img.shields.io/badge/Apache_JMeter-Performance-D22128?logo=apachejmeter)](https://jmeter.apache.org/)
[![Jira](https://img.shields.io/badge/Jira-Agile_Testing-0052CC?logo=jira)](https://www.atlassian.com/software/jira)
[![Node.js](https://img.shields.io/badge/Node.js-Execution-339933?logo=nodedotjs)](https://nodejs.org/)

A full-lifecycle Software Quality Assurance (SQA) and Software Development Engineer in Test (SDET) monorepo. This repository demonstrates the complete testing pipeline, from manual test strategy and Jira-based Agile defect triage to automated E2E browser regression and concurrent API load testing.

🎥 **[Watch the 5-Minute Framework Architecture & Execution Walkthrough](INSERT_YOUR_YOUTUBE_OR_LOOM_LINK_HERE)**

---

## 🏗️ System Architecture & Modules

### 1. Automated UI & DOM Regression (`/playwright-e2e-suite`)
An enterprise-grade, data-driven UI automation suite targeting complex booking and state-management flows (Adactin Hotel & ToolsQA).
* **Tech Stack:** Node.js, Playwright (Chromium, Firefox, WebKit).
* **Key Implementations:**
  * **Dynamic Locators:** Avoids fragile ID-binding by traversing the DOM for dynamic input arrays (e.g., dynamically indexed radio buttons in filtered search results).
  * **Environment Management:** Abstracts credentials securely via `.env` configurations.
  * **Web-First Assertions:** Utilizes Playwright's auto-waiting locators (`toBeVisible`, `not.toBeEmpty`) to handle asynchronous network rendering delays (e.g., Order ID generation).
  * **DRY Execution:** Utilizes `test.beforeEach()` hooks to optimize setup and teardown overhead across 7 concurrent positive and negative edge-case flows.

### 2. Performance & Load Engineering (`/jmeter-load-benchmarking`)
Multi-threaded API benchmarking to identify server bottlenecks, response time degradation, and concurrency limits.
* **Tech Stack:** Apache JMeter.
* **Key Implementations:**
  * Configured multi-user Thread Groups with orchestrated ramp-up periods.
  * Simulated constant and uniform random timers (`1000ms` - `5000ms`) to mimic real-world asynchronous traffic.
  * Extracted and chained dynamic session tokens using Regular Expression Extractors (`"email":"(.*?)"`).
  * Generated CLI-based CSV metric outputs mapping Latency, Throughput (req/sec), and Error % distributions.

### 3. Agile Defect Tracking & BDD Specifications (`/agile-test-management`)
End-to-end defect lifecycle management and test case execution mapping.
* **Tech Stack:** Jira Cloud, AIO Tests.
* **Key Implementations:**
  * Translated unstructured application requirements into structured `Given/When/Then` Gherkin Behavior-Driven Development (BDD) specifications.
  * Mapped end-to-end traceability matrix from user story creation to final test cycle execution.

### 4. Test Strategy & Validation Models (`/test-design-specifications`)
Core functional test engineering for stateful web forms (Jaiku/E-Commerce).
* **Key Implementations:**
  * Applied Equivalence Class Partitioning (ECP) and Boundary Value Analysis (BVA) to minimize test suite bloat while maximizing coverage on authentication gates.
  * Documented explicit positive paths and negative edge-case validation traps.

---

## 🚀 Local Execution Setup (Playwright E2E)

**1. Clone the repository**
```bash
git clone https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite.git
cd qa-engineering-and-automation-suite/playwright-e2e-suite
```

**2. Install dependencies**
```bash
npm install
npx playwright install --with-deps
```

**3. Configure Environment Variables**
Create a `.env` file in `playwright-e2e-suite/adactin-hotel-e2e-suite/`:
```env
ADACTIN_USER=your_test_username
ADACTIN_PASS=your_test_password
```

**4. Execute the Test Suite**
Run the tests across headless browsers (Chromium, Firefox, WebKit):
```bash
npm run test:ci
```
Run with the Playwright UI inspector for visual debugging:
```bash
npm run test:ui
```
Generate and open the HTML test report:
```bash
npm run report
```
