import test from 'node:test';
import assert from 'node:assert/strict';
import validate from '../../src/middlewares/validate.middleware.js';
import { createTransactionSchema, summaryQuerySchema, categorySummaryQuerySchema } from '../../src/validations/transaction.validation.js';
import { changeGoalStatusSchema } from '../../src/validations/savingsGoal.validation.js';
import { updateProfileSchema } from '../../src/validations/user.validation.js';

test('validation middleware formats Zod 4 issues for API errors', () => {
  const middleware = validate(createTransactionSchema);
  let receivedError;

  middleware({ body: {} }, {}, (error) => {
    receivedError = error;
  });

  assert.equal(receivedError.statusCode, 422);
  assert.equal(receivedError.message, 'Validation failed');
  assert.ok(
    receivedError.errors.some(
      (error) => error.field === 'transactionType' && error.message === 'Transaction type is required'
    )
  );
});

test('summary query schemas preserve date-range validation and category filters', () => {
  const validRange = {
    startDate: '2026-01-01',
    endDate: '2026-01-31',
  };

  assert.equal(summaryQuerySchema.safeParse(validRange).success, true);
  assert.equal(
    categorySummaryQuerySchema.safeParse({
      ...validRange,
      transactionType: 'EXPENSE',
    }).success,
    true
  );

  const invalidRange = {
    startDate: '2026-02-01',
    endDate: '2026-01-31',
  };

  assert.equal(summaryQuerySchema.safeParse(invalidRange).success, false);
  assert.equal(
    categorySummaryQuerySchema.safeParse({
      ...invalidRange,
      transactionType: 'INCOME',
    }).success,
    false
  );
});

test('transaction schema accepts a valid completed expense payload', () => {
  const result = createTransactionSchema.safeParse({
    transactionType: 'EXPENSE',
    amountCents: 1250,
    title: 'Groceries',
    transactionDate: '2026-12-24T00:00:00.000Z',
    fromAccount: '0123456789abcdef01234567',
  });

  assert.equal(result.success, true);
});

test('savings goal status schema retains its custom enum error', () => {
  const result = changeGoalStatusSchema.safeParse({ status: 'COMPLETED' });

  assert.equal(result.success, false);
  assert.equal(
    result.error.issues[0].message,
    'Status must be PAUSED, ACTIVE, or CANCELLED'
  );
});

test('profile update schema accepts valid optional profile fields', () => {
  const result = updateProfileSchema.safeParse({
    firstName: 'Eshetu',
    lastName: 'Tsegaye',
    phoneNumber: '+251 911 234 567',
  });

  assert.equal(result.success, true);
});

test('profile update schema accepts a nullable phone number', () => {
  const result = updateProfileSchema.safeParse({ phoneNumber: null });

  assert.equal(result.success, true);
});

test('profile update schema rejects invalid phone numbers', () => {
  const result = updateProfileSchema.safeParse({ phoneNumber: 'phone-number' });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.path[0] === 'phoneNumber'));
});

test('profile update schema rejects unknown fields', () => {
  const result = updateProfileSchema.safeParse({ role: 'admin' });

  assert.equal(result.success, false);
  assert.ok(result.error.issues.some((issue) => issue.code === 'unrecognized_keys'));
});
