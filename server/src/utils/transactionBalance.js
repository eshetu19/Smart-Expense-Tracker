import { TRANSACTION_STATUSES, TRANSACTION_TYPES } from '../config/constants.js';

export const getTransactionBalanceDelta = (transaction, sign = 1) => {
  if (transaction.status !== TRANSACTION_STATUSES.COMPLETED) return 0;

  const amountCents = transaction.amountCents;
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
    throw new TypeError('Transaction amount must be a positive safe integer');
  }

  if (transaction.transactionType === TRANSACTION_TYPES.INCOME) {
    return sign * amountCents;
  }

  if (transaction.transactionType === TRANSACTION_TYPES.EXPENSE) {
    return sign * -amountCents;
  }

  throw new TypeError('Unsupported transaction type');
};

export const getTransactionBalanceAccountId = (transaction) => {
  if (transaction.transactionType === TRANSACTION_TYPES.INCOME) {
    return transaction.toAccount;
  }

  if (transaction.transactionType === TRANSACTION_TYPES.EXPENSE) {
    return transaction.fromAccount;
  }

  return null;
};
