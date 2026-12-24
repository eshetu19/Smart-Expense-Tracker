import test from 'node:test';
import assert from 'node:assert/strict';
import { TRANSACTION_STATUSES, TRANSACTION_TYPES } from '../../src/config/constants.js';
import {
  getTransactionBalanceDelta,
  getTransactionBalanceAccountId,
} from '../../src/utils/transactionBalance.js';

test('completed income credits its destination account and reverses cleanly', () => {
  const transaction = {
    transactionType: TRANSACTION_TYPES.INCOME,
    status: TRANSACTION_STATUSES.COMPLETED,
    amountCents: 12500,
    toAccount: 'income-account',
  };

  assert.equal(getTransactionBalanceDelta(transaction), 12500);
  assert.equal(getTransactionBalanceDelta(transaction, -1), -12500);
  assert.equal(getTransactionBalanceAccountId(transaction), 'income-account');
});

test('completed expense debits its source account and reverses cleanly', () => {
  const transaction = {
    transactionType: TRANSACTION_TYPES.EXPENSE,
    status: TRANSACTION_STATUSES.COMPLETED,
    amountCents: 4500,
    fromAccount: 'expense-account',
  };

  assert.equal(getTransactionBalanceDelta(transaction), -4500);
  assert.equal(getTransactionBalanceDelta(transaction, -1), 4500);
  assert.equal(getTransactionBalanceAccountId(transaction), 'expense-account');
});

test('pending transactions do not affect account balances', () => {
  const transaction = {
    transactionType: TRANSACTION_TYPES.EXPENSE,
    status: TRANSACTION_STATUSES.PENDING,
    amountCents: 4500,
    fromAccount: 'expense-account',
  };

  assert.equal(getTransactionBalanceDelta(transaction), 0);
});
