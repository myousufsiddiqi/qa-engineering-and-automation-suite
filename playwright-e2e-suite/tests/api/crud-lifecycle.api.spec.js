const { test, expect } = require('@playwright/test');
const { ApiClient } = require('../../api/ApiClient');
const { validateSchema } = require('../../api/schemas');
const { buildBookingPayload } = require('../../api/bookingFactory');

test.describe('REST API - Booking CRUD Lifecycle & Contract Verification', () => {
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
    for (const id of createdBookingIds) {
      try {
        await api.deleteBooking(id, authToken);
      } catch {
        // Record may already have been deleted by the test itself
      }
    }
    await api.attachDiagnosticsOnFailure(testInfo);
  });

  test('POST /booking creates a booking matching createdBooking schema within SLA', async () => {
    const payload = buildBookingPayload();
    const res = await api.createBooking(payload);

    expect(res.status).toBe(200);
    expect(res.contentType).toContain('application/json');
    expect(res.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('createdBooking', res.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);

    createdBookingIds.push(res.body.bookingid);
    expect(res.body.booking).toEqual(payload);
  });

  test('GET /booking/:id retrieves persisted booking with matching schema', async () => {
    const payload = buildBookingPayload({ totalprice: 420, additionalneeds: 'Late Checkout' });
    const createRes = await api.createBooking(payload);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const getRes = await api.getBooking(bookingId);
    expect(getRes.status).toBe(200);
    expect(getRes.contentType).toContain('application/json');
    expect(getRes.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('booking', getRes.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(getRes.body).toEqual(payload);
  });

  test('GET /booking filters records by firstname and lastname matching bookingIdList schema', async () => {
    const payload = buildBookingPayload();
    const createRes = await api.createBooking(payload);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const listRes = await api.getBookingIds({
      firstname: payload.firstname,
      lastname: payload.lastname,
    });

    expect(listRes.status).toBe(200);
    expect(listRes.contentType).toContain('application/json');
    expect(listRes.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('bookingIdList', listRes.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(listRes.body.map((item) => item.bookingid)).toContain(bookingId);
  });

  test('PUT /booking/:id replaces entire booking with auth cookie and persists changes', async () => {
    const initialPayload = buildBookingPayload({ totalprice: 180, depositpaid: true });
    const createRes = await api.createBooking(initialPayload);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const updatedPayload = buildBookingPayload({
      totalprice: 550,
      depositpaid: false,
      bookingdates: { checkin: '2026-12-22', checkout: '2026-12-28' },
      additionalneeds: 'Airport Transfer',
    });

    const putRes = await api.updateBooking(bookingId, updatedPayload, authToken);
    expect(putRes.status).toBe(200);
    expect(putRes.contentType).toContain('application/json');
    expect(putRes.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('booking', putRes.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(putRes.body).toEqual(updatedPayload);

    const verifyGet = await api.getBooking(bookingId);
    expect(verifyGet.status).toBe(200);
    expect(verifyGet.body).toEqual(updatedPayload);
  });

  test('PATCH /booking/:id partially mutates specified fields while preserving untouched fields', async () => {
    const initialPayload = buildBookingPayload({ totalprice: 300, additionalneeds: 'Breakfast' });
    const createRes = await api.createBooking(initialPayload);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const patchRes = await api.partialUpdateBooking(
      bookingId,
      { totalprice: 375, additionalneeds: 'Ocean View Upgrade' },
      authToken
    );

    expect(patchRes.status).toBe(200);
    expect(patchRes.contentType).toContain('application/json');
    expect(patchRes.durationMs).toBeLessThan(api.slaMs);

    const schemaCheck = validateSchema('booking', patchRes.body);
    expect(schemaCheck.valid, schemaCheck.errors).toBe(true);
    expect(patchRes.body.totalprice).toBe(375);
    expect(patchRes.body.additionalneeds).toBe('Ocean View Upgrade');
    expect(patchRes.body.firstname).toBe(initialPayload.firstname);
    expect(patchRes.body.lastname).toBe(initialPayload.lastname);
    expect(patchRes.body.bookingdates).toEqual(initialPayload.bookingdates);

    const verifyGet = await api.getBooking(bookingId);
    expect(verifyGet.status).toBe(200);
    expect(verifyGet.body.totalprice).toBe(375);
    expect(verifyGet.body.additionalneeds).toBe('Ocean View Upgrade');
  });

  test('DELETE /booking/:id deletes resource and subsequent GET returns 404', async () => {
    const payload = buildBookingPayload();
    const createRes = await api.createBooking(payload);
    expect(createRes.status).toBe(200);
    const bookingId = createRes.body.bookingid;
    createdBookingIds.push(bookingId);

    const deleteRes = await api.deleteBooking(bookingId, authToken);
    expect(deleteRes.status).toBe(201);
    expect(deleteRes.durationMs).toBeLessThan(api.slaMs);
    createdBookingIds = createdBookingIds.filter((id) => id !== bookingId);

    const getAfterDelete = await api.getBooking(bookingId);
    expect(getAfterDelete.status).toBe(404);
  });

  test('End-to-End CRUD Lifecycle: POST -> GET -> PUT -> PATCH -> DELETE -> GET 404', async () => {
    // 1. CREATE
    const initial = buildBookingPayload({ totalprice: 200, additionalneeds: 'WiFi' });
    const postRes = await api.createBooking(initial);
    expect(postRes.status).toBe(200);
    expect(validateSchema('createdBooking', postRes.body).valid).toBe(true);
    const bookingId = postRes.body.bookingid;
    createdBookingIds.push(bookingId);

    // 2. READ
    const getRes = await api.getBooking(bookingId);
    expect(getRes.status).toBe(200);
    expect(validateSchema('booking', getRes.body).valid).toBe(true);
    expect(getRes.body).toEqual(initial);

    // 3. FULL UPDATE (PUT)
    const replaced = buildBookingPayload({ totalprice: 499, depositpaid: false, additionalneeds: 'Spa' });
    const putRes = await api.updateBooking(bookingId, replaced, authToken);
    expect(putRes.status).toBe(200);
    expect(validateSchema('booking', putRes.body).valid).toBe(true);
    expect(putRes.body).toEqual(replaced);

    // 4. PARTIAL UPDATE (PATCH)
    const patchRes = await api.partialUpdateBooking(bookingId, { depositpaid: true }, authToken);
    expect(patchRes.status).toBe(200);
    expect(validateSchema('booking', patchRes.body).valid).toBe(true);
    expect(patchRes.body.depositpaid).toBe(true);
    expect(patchRes.body.totalprice).toBe(499);

    // 5. DELETE
    const delRes = await api.deleteBooking(bookingId, authToken);
    expect(delRes.status).toBe(201);
    createdBookingIds = createdBookingIds.filter((id) => id !== bookingId);

    // 6. VERIFY REMOVAL (404)
    const verifyDeleted = await api.getBooking(bookingId);
    expect(verifyDeleted.status).toBe(404);
  });
});
