const logger = require('../utils/logger');

const DEFAULT_BASE_URL = 'https://restful-booker.herokuapp.com';
const DEFAULT_SLA_MS = 5000;

function sanitizeForLog(value) {
  if (!value || typeof value !== 'object') return value;
  const clone = Array.isArray(value) ? [...value] : { ...value };
  for (const key of Object.keys(clone)) {
    const lower = key.toLowerCase();
    if (lower === 'password' || lower === 'token' || lower === 'cookie' || lower === 'authorization') {
      clone[key] = '[REDACTED]';
    } else if (clone[key] && typeof clone[key] === 'object') {
      clone[key] = sanitizeForLog(clone[key]);
    }
  }
  return clone;
}

class ApiClient {
  /**
   * @param {import('@playwright/test').APIRequestContext} request
   * @param {{ baseURL?: string }} [options]
   */
  constructor(request, options = {}) {
    this.request = request;
    this.baseURL = (options.baseURL || process.env.API_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, '');
    this.slaMs = Number(process.env.API_SLA_MS) || DEFAULT_SLA_MS;
    this.history = [];
  }

  /**
   * Executes an HTTP request, measures elapsed time, logs via Winston, and stores sanitized diagnostics.
   */
  async _send(method, endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = {
      Accept: 'application/json',
      ...(options.headers || {}),
    };

    const fetchOptions = {
      method,
      headers,
      ...(options.data !== undefined ? { data: options.data } : {}),
      ...(options.params !== undefined ? { params: options.params } : {}),
    };

    logger.info(`API ${method} ${url}`);
    let startedAt = Date.now();
    let response;
    try {
      response = await this.request.fetch(url, fetchOptions);
    } catch (err) {
      if (err && /ECONNRESET|ETIMEDOUT|EAI_AGAIN/i.test(String(err.message))) {
        logger.warn(`Transient transport error (${err.message}) on ${method} ${endpoint}; retrying once`);
        startedAt = Date.now();
        response = await this.request.fetch(url, fetchOptions);
      } else {
        throw err;
      }
    }
    const durationMs = Date.now() - startedAt;

    const status = response.status();
    const responseHeaders = response.headers();
    const contentType = responseHeaders['content-type'] || '';
    const rawBody = await response.text();

    let body = rawBody;
    if (contentType.includes('application/json') && rawBody) {
      try {
        body = JSON.parse(rawBody);
      } catch {
        body = rawBody;
      }
    }

    logger.info(`API ${method} ${endpoint} -> ${status} (${durationMs}ms)`);
    logger.debug(`API Exchange Detail: ${JSON.stringify({
      method,
      url,
      status,
      durationMs,
      requestBody: sanitizeForLog(options.data),
      responseBody: sanitizeForLog(body),
    })}`);

    this.history.push({
      timestamp: new Date().toISOString(),
      method,
      url,
      requestHeaders: sanitizeForLog(headers),
      requestBody: sanitizeForLog(options.data),
      status,
      durationMs,
      responseHeaders,
      responseBody: sanitizeForLog(body),
    });

    return {
      response,
      status,
      headers: responseHeaders,
      contentType,
      body,
      rawBody,
      durationMs,
    };
  }

  async ping() {
    return this._send('GET', '/ping');
  }

  async createToken(credentials) {
    return this._send('POST', '/auth', {
      headers: { 'Content-Type': 'application/json' },
      data: credentials,
    });
  }

  async authenticate(credentials) {
    const creds = credentials || {
      username: process.env.BOOKER_API_USER || 'admin',
      password: process.env.BOOKER_API_PASS || 'password123',
    };
    const result = await this.createToken(creds);
    if (result.status !== 200 || !result.body || !result.body.token) {
      throw new Error(`Authentication failed: status=${result.status} body=${result.rawBody}`);
    }
    return result.body.token;
  }

  async createBooking(payload) {
    return this._send('POST', '/booking', {
      headers: { 'Content-Type': 'application/json' },
      data: payload,
    });
  }

  async postRawBooking(rawString) {
    return this._send('POST', '/booking', {
      headers: { 'Content-Type': 'application/json' },
      data: rawString,
    });
  }

  async getBooking(bookingId) {
    return this._send('GET', `/booking/${bookingId}`);
  }

  async getBookingIds(params = {}) {
    return this._send('GET', '/booking', { params });
  }

  async updateBooking(bookingId, payload, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Cookie = `token=${token}`;
    }
    return this._send('PUT', `/booking/${bookingId}`, {
      headers,
      data: payload,
    });
  }

  async partialUpdateBooking(bookingId, payload, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
      headers.Cookie = `token=${token}`;
    }
    return this._send('PATCH', `/booking/${bookingId}`, {
      headers,
      data: payload,
    });
  }

  async deleteBooking(bookingId, token) {
    const headers = {};
    if (token) {
      headers.Cookie = `token=${token}`;
    }
    return this._send('DELETE', `/booking/${bookingId}`, { headers });
  }

  getHistory() {
    return this.history;
  }

  /**
   * Attaches sanitized request/response exchange history to Allure & Playwright HTML reports on failure.
   * @param {import('@playwright/test').TestInfo} testInfo
   */
  async attachDiagnosticsOnFailure(testInfo) {
    if (testInfo.status !== testInfo.expectedStatus && this.history.length > 0) {
      logger.error(`Test failed: "${testInfo.title}" — attaching ${this.history.length} API exchange(s)`);
      await testInfo.attach('api-request-response-log.json', {
        body: Buffer.from(JSON.stringify(this.history, null, 2), 'utf-8'),
        contentType: 'application/json',
      });
    }
  }
}

module.exports = { ApiClient, DEFAULT_BASE_URL, DEFAULT_SLA_MS };
