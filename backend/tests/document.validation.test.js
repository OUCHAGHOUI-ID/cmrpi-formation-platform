const test = require('node:test');
const assert = require('node:assert/strict');

const { extractRegistrationId } = require('../validators/document.validator');

test('extractRegistrationId supports snake_case and camelCase payloads', () => {
  assert.equal(extractRegistrationId({ registration_id: '12' }), 12);
  assert.equal(extractRegistrationId({ registrationId: '7' }), 7);
  assert.equal(extractRegistrationId({ registrationId: 3 }), 3);
});

test('extractRegistrationId rejects empty or invalid values', () => {
  assert.equal(extractRegistrationId({ registration_id: '' }), null);
  assert.equal(extractRegistrationId({ registrationId: 'abc' }), null);
  assert.equal(extractRegistrationId({}), null);
});
