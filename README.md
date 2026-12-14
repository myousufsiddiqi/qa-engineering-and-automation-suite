# Enterprise Quality Assurance & Test Automation Architecture

[![Playwright Tests](https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite/actions/workflows/playwright.yml/badge.svg)](https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite/actions/workflows/playwright.yml)
![Playwright](https://img.shields.io/badge/-Playwright-45ba4b?style=flat-square&logo=playwright&logoColor=white)
![REST API](https://img.shields.io/badge/-REST_API_AJV_Schema-1f6feb?style=flat-square&logo=openapiinitiative&logoColor=white)
![JMeter](https://img.shields.io/badge/-Apache_JMeter-D22128?style=flat-square&logo=apachejmeter&logoColor=white)
![Jira Cloud](https://img.shields.io/badge/-Jira_Cloud-0052CC?style=flat-square&logo=jira&logoColor=white)
![Node.js](https://img.shields.io/badge/-Node.js-339933?style=flat-square&logo=node.js&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/-GitHub_Actions-2088FF?style=flat-square&logo=githubactions&logoColor=white)

A full-lifecycle Software Development Engineer in Test (SDET) monorepo demonstrating **65 automated Playwright tests (47 cross-browser UI E2E + 18 REST API contract/CRUD)** alongside Apache JMeter concurrency load benchmarking, Jira Cloud AIO test cycles, and foundational ECP/BVA test design specifications.

📺 **[Watch the 5-Minute Framework Architecture & Execution Walkthrough here](https://drive.google.com/file/d/1DaI2iuNl6euDF-qIojMrRT0txoBLAPwe/view?usp=sharing)**

## 🏗️ Architecture & CI/CD Pipeline

This repository implements a dual-gate continuous integration testing strategy orchestrated via **GitHub Actions** (`.github/workflows/playwright.yml`) on every `push` and `pull_request` to `main`:
* **`api-tests` (Parallel Fast Contract Gate):** Installs Node dependencies only (no browser binaries), runs `npm run test:api` against the isolated `api` project, and uploads Playwright HTML & Allure result artifacts (30-day retention).
* **`test` (Cross-Browser UI E2E Gate):** Installs Chromium, Firefox, and WebKit binaries (`npx playwright install --with-deps`), executes `npm run test:ci` (with `testIgnore: /.*\/api\/.*/`), and archives HTML & Allure test artifacts.

## 📊 Test Coverage Summary

| Suite / Module | Tooling & Pattern | Specs / Artifacts | Test Count |
| :--- | :--- | :--- | :--- |
| **UI E2E — Adactin Hotel** (`adactin-hotel-e2e-suite/`) | Playwright (`chromium`, `firefox`, `webkit`) | 2 specs (`positive`, `negative`) | **7 UI E2E** |
| **UI E2E — DemoQA / ToolsQA** (`toolsqa-form-automation/`) | Playwright + 7 POM classes + Allure + Winston | 6 specs (`elements`, `alerts`, `bookstore`, `widgets`, `forms`, `login`) | **40 UI E2E** |
| **REST API Contract & CRUD** (`tests/api/`) | Playwright `APIRequestContext` + `ajv` JSON Schema + Winston + Allure | 3 specs (`auth`, `crud-lifecycle`, `negative-contract`) | **18 REST API** |
| **Total Automated Playwright Suite** | **Cross-Browser UI + Headless API CI Gates** | **11 spec files** | **65 Playwright tests** |
| **Performance & Load** (`jmeter-load-benchmarking/`) | Apache JMeter 5.6.3 (10 VUs, 5s ramp-up, 2 loops, Regex correlation) | `api-performance-load-test.jmx` + benchmark report | **Load Suite** |
| **Manual & Agile QA** (`test-design-specifications/`, `agile-test-management/`) | ECP/BVA Matrix + Jira Cloud AIO Tests (`Cycle_01`) | Matrix PDF + Jira cycle execution report | **10 ECP/BVA + 24 Jira** |

## 🗂️ Infrastructure Modules

### 1. Automated UI Regression & REST API Contract Suite (`playwright-e2e-suite/`)
A modular Playwright automation suite totaling **65 automated tests**: **47 UI E2E tests** across 8 specs paired with **18 headless REST API contract & CRUD tests** across 3 specs.

* **UI E2E Regression (`adactin-hotel-e2e-suite/` & `toolsqa-form-automation/`):**
  * **Design Pattern:** Strict Page Object Model (POM) architecture (7 POM classes) isolating locators and page interactions from test assertions.
  * **Resilience:** Utilizes Playwright's web-first auto-waiting assertions (`expect(locator).toBeVisible()`) and dynamic DOM targeting to resist index shifting.
  * **Security:** Zero-credential leakage via `.env` parameterization.
  * **Execution:** Configured for cross-browser matrix testing (Chromium, WebKit, Firefox) via CI/CD.
* **REST API Contract & CRUD Suite (`api/` & `tests/api/`):**
  * **Native `APIRequestContext` Client (`api/ApiClient.js`):** Encapsulates cookie/token authentication, env-driven `API_BASE_URL` (defaulting to `https://restful-booker.herokuapp.com`), SLA latency timing (`API_SLA_MS`), transient transport retry, credential-redacted Winston logging, and automatic Allure/HTML payload attachments on failure.
  * **Strict JSON Schema Validation (`api/schemas.js`):** Compiled `ajv` schemas enforce required properties, exact types, `additionalProperties: false`, and `YYYY-MM-DD` date formats across auth and booking payloads.
  * **Isolated Test Specs (`tests/api/`):**
    * `auth.api.spec.js` (4 tests): Health check (`/ping`), valid token issuance, invalid/empty credential contracts.
    * `crud-lifecycle.api.spec.js` (7 tests): Full `POST` → `GET` → `PUT` → `PATCH` → `DELETE` → `GET 404` persistence lifecycle and query filtering with isolated factory-generated data and guaranteed `afterEach` cleanup.
    * `negative-contract.api.spec.js` (7 tests): Non-existent ID (`404`), missing required fields, invalid data types, malformed JSON (`400`), and unauthorized `PUT`/`PATCH`/`DELETE` (`403`) guardrails.

### 2. Performance & Load Benchmarking (`jmeter-load-benchmarking/`)
Concurrency load testing infrastructure designed to establish latency and throughput baselines for REST APIs and Web endpoints.
* **Traffic Emulation:** Multi-threaded Thread Groups configured with structured ramp-up cycles and Constant/Uniform Random timers to simulate real-world user load.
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

### Running the Playwright REST API & UI Suites
```bash
# Clone the repository
git clone https://github.com/myousufsiddiqi/qa-engineering-and-automation-suite.git
cd qa-engineering-and-automation-suite/playwright-e2e-suite

# Install dependencies
npm install

# Run the headless REST API Contract & CRUD Suite (no browser install needed)
npm run test:api

# Install browsers for cross-browser UI E2E testing
npx playwright install --with-deps

# Execute headless UI tests across Chromium, Firefox, and WebKit (CI Mode)
npm run test:ci

# Open the interactive UI Trace Viewer
npm run test:ui

# View HTML Test Report
npm run report
```
