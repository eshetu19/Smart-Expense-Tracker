import test from 'node:test';
import assert from 'node:assert/strict';
import validate from '../../src/middlewares/validate.middleware.js';
import { createTransactionSchema } from '../../src/validations/transaction.validation.js';
import { changeGoalStatusSchema } from '../../src/validations/savingsGoal.validation.js';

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
