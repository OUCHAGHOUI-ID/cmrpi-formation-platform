const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeIban,
  isValidIban,
  validateParametre,
} = require('../validators/parametre.validator');
const { isAdmin } = require('../middlewares/admin.middleware');

const runValidation = async (payload) => {
  const req = { body: payload };
  const res = {
    statusCode: null,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.payload = data;
      return this;
    },
  };
  let nextCalled = false;
  const next = () => {
    nextCalled = true;
  };

  for (const middleware of validateParametre) {
    await middleware(req, res, next);
    if (res.statusCode && res.statusCode !== 200) {
      break;
    }
  }

  return { req, res, nextCalled };
};

test('normalizeIban strips spaces and uppercases the value', () => {
  assert.equal(normalizeIban(' ma64 0000 0000 0000 0000 0000 0000 '), 'MA64000000000000000000000000');
});

test('isValidIban accepts a valid Moroccan IBAN with or without spaces', () => {
  assert.equal(isValidIban('MA64000000000000000000000000'), true);
  assert.equal(isValidIban('MA64 0000 0000 0000 0000 0000 0000'), true);
});

test('isValidIban rejects invalid checksum, wrong length, wrong country and invalid characters', () => {
  assert.equal(isValidIban('MA64 0000 0000 0000 0000 0000 0001'), false);
  assert.equal(isValidIban('MA6400000000000000000000'), false);
  assert.equal(isValidIban('FR6400000000000000000000000000'), false);
  assert.equal(isValidIban('MA64-0000-0000-0000-0000-0000-0000'), false);
});

test('validateParametre accepts valid bank data and rejects invalid bank data', async () => {
  const valid = await runValidation({
    nom_organisation: 'CMRPI',
    bank_name: 'Attijariwafa Bank',
    bank_account_holder: 'CMRPI SARL',
    rib: '12345678901234567890',
    iban: 'MA64 0000 0000 0000 0000 0000 0000',
    bic_swift: 'ATWAMAMCXXX',
  });
  assert.equal(valid.nextCalled, true);
  assert.equal(valid.res.statusCode, null);

  const invalid = await runValidation({
    nom_organisation: 'CMRPI',
    rib: '!!!',
    iban: 'MA64 0000 0000 0000 0000 0000 0001',
    bic_swift: 'INVALID',
  });
  assert.equal(invalid.res.statusCode, 400);
  assert.ok(Array.isArray(invalid.res.payload.errors));
});

test('isAdmin enforces authentication and admin role strictly', () => {
  const makeRes = () => ({
    statusCode: null,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.payload = data;
      return this;
    },
  });

  let called = false;
  const next = () => {
    called = true;
  };

  const unauthRes = makeRes();
  isAdmin({}, unauthRes, next);
  assert.equal(unauthRes.statusCode, 401);

  const forbiddenRes = makeRes();
  isAdmin({ user: { role_name: 'Utilisateur' } }, forbiddenRes, next);
  assert.equal(forbiddenRes.statusCode, 403);

  const adminRes = makeRes();
  isAdmin({ user: { role_name: 'Administrateur' } }, adminRes, next);
  assert.equal(adminRes.statusCode, null);
  assert.equal(called, true);
});
