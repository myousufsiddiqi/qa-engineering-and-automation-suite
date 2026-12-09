const { test, expect } = require('@playwright/test');
const { ApiClient } = require('../../api/ApiClient');
const { buildBookingPayload } = require('../../api/bookingFactory');

test.describe('REST API - Negative, Boundary & Authorization Guardrails', () => {
  /** @type {ApiClient} */
  let api;
  /** @type {string} */
  let authToken;
  /** @type {number[]} */
  let createdBookingIds;

  test.beforeAll(async ({ request }) => {
    const setupClient = new ApiClient(request);
    authToken = await setupClient.authenticate();
  });

  test.beforeEach(({ request }) => {
    api = new ApiClient(request);
    createdBookingIds = [];
  });

  test.afterEach(async ({}, testInfo) => {
    if (createdBookingIds.length > 0) {
      for (const id of createdBookingIds) {
        try {
          await api.deleteBooking(id, authToken);
        } catch {
          // Ignore cleanup errors for already-removed records
        }
      }
    }
    await api.attachDiagnosticsOnFailure(testInfo);
  });

  test('GET /booking/:id returns 404 Not Found for non-existent booking ID', async () => {
    const res = await api.getBooking(999999999);

    expect(res.status).toBe(404);
    expect(res.rawBody).toContain('Not Found');
    expect(res.durationMs).toBeLessThan(api.slaMs);
  });

  test('POST /booking rejects payload missing required fields', async () => {
    const incompletePayload = { firstname: 'IncompleteOnly' };
    const res = await api.createBooking(incompletePayload);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body && res.body.bookingid).toBeFalsy();
  });

  test('POST /booking rejects payload with invalid data types', async () => {
    const invalidTypesPayload = {
      firstname: 12345,
      lastname: null,
      totalprice: 'not-a-number',
      depositpaid: 'not-a-boolean',
      bookingdates: '2026-12-20',
    };
    const res = await api.createBooking(invalidTypesPayload);

    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.body && res.body.bookingid).toBeFalsy();
  });

  test('POST /booking rejects malformed JSON body with 400 Bad Request', async () => {
    const res = await api.postRawBooking('{"firstname": "BrokenJson", "totalprice": ');

    expect(res.status).toBe(400);
    expect(res.rawBody).toContain('Bad Request');
  });

  test('PUT /booking/:id without auth cookie returns 403 Forbidden and preserves record', async () => {
    const original = buildBookingPayload({ totalprice: 310 });
    const createRes = await api.createBooking(original);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const unauthorizedPut = await api.updateBooking(
      bookingId,
      buildBookingPayload({ totalprice: 9999 }),
      undefined
    );

    expect(unauthorizedPut.status).toBe(403);
    expect(unauthorizedPut.rawBody).toContain('Forbidden');

    const verifyUnchanged = await api.getBooking(bookingId);
    expect(verifyUnchanged.status).toBe(200);
    expect(verifyUnchanged.body.totalprice).toBe(310);
  });

  test('PATCH /booking/:id without auth cookie returns 403 Forbidden and preserves record', async () => {
    const original = buildBookingPayload({ additionalneeds: 'Quiet Room' });
    const createRes = await api.createBooking(original);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const unauthorizedPatch = await api.partialUpdateBooking(
      bookingId,
      { additionalneeds: 'Tampered' },
      undefined
    );

    expect(unauthorizedPatch.status).toBe(403);
    expect(unauthorizedPatch.rawBody).toContain('Forbidden');

    const verifyUnchanged = await api.getBooking(bookingId);
    expect(verifyUnchanged.status).toBe(200);
    expect(verifyUnchanged.body.additionalneeds).toBe('Quiet Room');
  });

  test('DELETE /booking/:id without auth cookie or with invalid token returns 403 Forbidden', async () => {
    const original = buildBookingPayload();
    const createRes = await api.createBooking(original);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const noTokenDelete = await api.deleteBooking(bookingId, undefined);
    expect(noTokenDelete.status).toBe(403);
    expect(noTokenDelete.rawBody).toContain('Forbidden');

    const forgedTokenDelete = await api.deleteBooking(bookingId, 'forged_invalid_token_123');
    expect(forgedTokenDelete.status).toBe(403);
    expect(forgedTokenDelete.rawBody).toContain('Forbidden');

    const verifyStillExists = await api.getBooking(bookingId);
    expect(verifyStillExists.status).toBe(200);
    expect(verifyStillExists.body.firstname).toBe(original.firstname);
  });
});
