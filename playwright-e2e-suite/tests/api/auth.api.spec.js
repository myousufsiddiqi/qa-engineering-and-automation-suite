const { test, expect } = require('@playwright/test');
const { ApiClient } = require('../../api/ApiClient');
const { validateSchema } = require('../../api/schemas');

test.describe('REST API - Health & Authentication Contracts', () => {
  /** @type {ApiClient} */
  let api;

  test.beforeEach(({ request }) => {
    api = new ApiClient(request);
  });

  test.afterEach(async ({}, testInfo) => {
    await api.attachDiagnosticsOnFailure(testInfo);
  });

  test('GET /ping returns 201 health status within SLA', async () => {
    const res = await api.ping();

    expect(res.status).toBe(201);
    expect(res.contentType).toContain('text/plain');
    expect(res.rawBody).toBe('Created');
    expect(res.durationMs).toBeLessThan(api.slaMs);
  });

  test('POST /auth returns valid token matching authToken schema for valid credentials', async () => {
    const res = await api.createToken({
      username: process.env.BOOKER_API_USER || 'admin',
      password: process.env.BOOKER_API_PASS || 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.contentType).toContain('application/json');
    expect(res.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('authToken', res.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(res.body.token.length).toBeGreaterThanOrEqual(8);
  });

  test('POST /auth rejects invalid credentials with Bad credentials schema', async () => {
    const res = await api.createToken({
      username: 'invalid_sdet_user',
      password: 'wrong_password_999',
    });

    expect(res.status).toBe(200);
    expect(res.contentType).toContain('application/json');
    expect(res.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('authError', res.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(res.body.token).toBeUndefined();
  });

  test('POST /auth rejects empty credentials payload with Bad credentials schema', async () => {
    const res = await api.createToken({});

    expect(res.status).toBe(200);
    expect(res.contentType).toContain('application/json');
    expect(res.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('authError', res.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(res.body.token).toBeUndefined();
  });
});
