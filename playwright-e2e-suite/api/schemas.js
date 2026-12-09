const Ajv = require('ajv');

const ajv = new Ajv({ allErrors: true, strict: false });

const DATE_PATTERN = '^\\d{4}-\\d{2}-\\d{2}$';

const bookingDatesSchema = {
  type: 'object',
  required: ['checkin', 'checkout'],
  additionalProperties: false,
  properties: {
    checkin: { type: 'string', pattern: DATE_PATTERN },
    checkout: { type: 'string', pattern: DATE_PATTERN },
  },
};

const bookingSchema = {
  type: 'object',
  required: ['firstname', 'lastname', 'totalprice', 'depositpaid', 'bookingdates'],
  additionalProperties: false,
  properties: {
    firstname: { type: 'string', minLength: 1 },
    lastname: { type: 'string', minLength: 1 },
    totalprice: { type: 'integer', minimum: 0 },
    depositpaid: { type: 'boolean' },
    bookingdates: bookingDatesSchema,
    additionalneeds: { type: 'string' },
  },
};

const createdBookingSchema = {
  type: 'object',
  required: ['bookingid', 'booking'],
  additionalProperties: false,
  properties: {
    bookingid: { type: 'integer', minimum: 1 },
    booking: bookingSchema,
  },
};

const bookingIdListSchema = {
  type: 'array',
  items: {
    type: 'object',
    required: ['bookingid'],
    additionalProperties: false,
    properties: {
      bookingid: { type: 'integer', minimum: 1 },
    },
  },
};

const authTokenSchema = {
  type: 'object',
  required: ['token'],
  additionalProperties: false,
  properties: {
    token: { type: 'string', minLength: 1 },
  },
};

const authErrorSchema = {
  type: 'object',
  required: ['reason'],
  additionalProperties: false,
  properties: {
    reason: { type: 'string', const: 'Bad credentials' },
  },
};

const validators = {
  booking: ajv.compile(bookingSchema),
  createdBooking: ajv.compile(createdBookingSchema),
  bookingIdList: ajv.compile(bookingIdListSchema),
  authToken: ajv.compile(authTokenSchema),
  authError: ajv.compile(authErrorSchema),
};

/**
 * Validates a response payload against a compiled JSON Schema.
 * @param {keyof typeof validators} schemaName
 * @param {unknown} payload
 * @returns {{ valid: boolean, errors: string }}
 */
function validateSchema(schemaName, payload) {
  const validate = validators[schemaName];
  if (!validate) {
    throw new Error(`Unknown JSON schema: "${schemaName}"`);
  }
  const valid = validate(payload);
  return {
    valid: Boolean(valid),
    errors: valid ? '' : ajv.errorsText(validate.errors, { separator: '; ' }),
  };
}

module.exports = {
  bookingSchema,
  createdBookingSchema,
  bookingIdListSchema,
  authTokenSchema,
  authErrorSchema,
  validateSchema,
};
