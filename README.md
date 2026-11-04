# Enterprise Quality Assurance & Test Automation Architecture

![Playwright](https://img.shields.io/badge/-Playwright-45ba4b?style=flat-square&logo=playwright&logoColor=white)
![JMeter](https://img.shields.io/badge/-Apache_JMeter-D22128?style=flat-square&logo=apachejmeter&logoColor=white)
![Jira Cloud](https://img.shields.io/badge/-Jira_Cloud-0052CC?style=flat-square&logo=jira&logoColor=white)
![Node.js](https://img.shields.io/badge/-Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/-GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

A full-lifecycle Software Development Engineer in Test (SDET) monorepo demonstrating a comprehensive quality engineering pipeline. This architecture spans foundational manual test design, agile defect management, Page Object Model (POM) UI automation, and concurrent performance benchmarking.

📺 **[Watch the 5-Minute Framework Architecture & Execution Walkthrough here](https://drive.google.com/file/d/1DaI2iuNl6euDF-qIojMrRT0txoBLAPwe/view?usp=sharing)**

## 🏗️ Architecture & CI/CD Pipeline

This repository implements a modern continuous integration testing strategy. UI regression suites are orchestrated via **GitHub Actions**, automatically executing cross-browser headless validation (Chromium, Firefox, WebKit) on code pushes to the `main` branch, generating downloadable HTML test artifacts.

## 🗂️ Infrastructure Modules

### 1. Automated UI Regression (`playwright-e2e-suite/`)
An End-to-End browser automation suite targeting dynamic e-commerce and web form platforms. 
* **Design Pattern:** Strict Page Object Model (POM) architecture isolating locators and page interactions from test assertions.
* **Resilience:** Utilizes Playwright's web-first auto-waiting assertions (`expect(locator).toBeVisible()`) and dynamic DOM targeting to resist index shifting.
* **Security:** Zero-credential leakage via `.env` parameterization.
* **Execution:** Configured for cross-browser matrix testing (Chromium, WebKit, Firefox) via CI/CD.

### 2. Performance & Load Benchmarking (`jmeter-load-benchmarking/`)
Concurrency load testing infrastructure designed to establish latency and throughput baselines for REST APIs and Web endpoints.
* **Traffic Emulation:** Multi-threaded Thread Groups configured with structured ramp-up cycles and Gaussian random timers to simulate real-world user load.
* **Data Correlation:** Implements Regular Expression Extractors to dynamically capture and chain API response parameters across subsequent HTTP requests.
* **Telemetry:** Validates HTTP 200/201 assertions and tracks latency, throughput, and error rates via statistical listener dashboards.

### 3. Test Design & Strategy (`test-design-specifications/`)
Foundational black-box test engineering documentation defining strict validation constraints for stateful social registration flows.
* **Methodologies:** Equivalence Class Partitioning (ECP) and Boundary Value Analysis (BVA).
* **Scope:** Maps Positive/Negative edge cases, input boundary constraints, mandatory field validation traps, and case-sensitivity handling.

### 4. Agile Test Management (`agile-test-management/`)
Defect triage and agile test cycle traceability utilizing Jira Cloud and AIO Tests.
* **Traceability:** End-to-end mapping of business requirements to executable test cases.
* **Execution:** Documented formal test cycles detailing preconditions, step execution, defect logging, and pass/fail analytics distributions.

## 🚀 Local Execution & Quick Start

**Prerequisites:** Node.js (v22+) and Java 8+ (for JMeter).

### Running the Playwright E2E Suite
```bash
# Clone the repository
git clone [https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite.git](https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite.git)
cd qa-engineering-and-automation-suite/playwright-e2e-suite

# Install dependencies and browsers
npm install
npx playwright install --with-deps

# Execute headless tests across all browsers (CI Mode)
npm run test:ci

# Open the interactive UI Trace Viewer
npm run test:ui

# View HTML Test Report
npm run report
