const crypto = require('crypto');

/**
 * Generates an isolated, unique booking payload for deterministic test execution.
 * @param {Record<string, unknown>} [overrides]
 */
function buildBookingPayload(overrides = {}) {
  const uniqueSuffix = crypto.randomBytes(4).toString('hex');
  return {
    firstname: `SDET_${uniqueSuffix}`,
    lastname: `Auto_${uniqueSuffix}`,
    totalprice: 250,
    depositpaid: true,
    bookingdates: {
      checkin: '2026-12-20',
      checkout: '2026-12-25',
    },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}

module.exports = { buildBookingPayload };
