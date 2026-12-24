import test from 'node:test';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import Budget from '../../src/models/Budget.js';
import EmailVerificationToken from '../../src/models/EmailVerificationToken.js';
import PasswordResetToken from '../../src/models/PasswordResetToken.js';
import RefreshToken from '../../src/models/RefreshToken.js';
import ReportExport from '../../src/models/ReportExport.js';

const findIndex = (Model, expectedKey) =>
  Model.schema.indexes().find(([key]) =>
    isDeepStrictEqual(key, expectedKey)
  );

test('active budgets use a currency-aware partial unique index', () => {
  const index = findIndex(Budget, {
    user: 1,
    category: 1,
    period: 1,
    startDate: 1,
    currency: 1,
  });

  assert.ok(index);
  assert.equal(index[1].unique, true);
  assert.deepEqual(index[1].partialFilterExpression, { isActive: true });
});

test('authentication token expiration indexes use TTL deletion', () => {
  for (const Model of [
    EmailVerificationToken,
    PasswordResetToken,
    RefreshToken,
  ]) {
    const index = findIndex(Model, { expiresAt: 1 });

    assert.ok(index);
    assert.equal(index[1].expireAfterSeconds, 0);
  }
});

test('report export expiration remains indexed without TTL deletion', () => {
  const index = findIndex(ReportExport, { expiresAt: 1 });

  assert.ok(index);
  assert.equal(index[1].expireAfterSeconds, undefined);
});
