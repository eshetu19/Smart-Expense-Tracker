import test from 'node:test';
import assert from 'node:assert/strict';
import TransactionTag from '../../src/models/TransactionTag.js';

test('transaction-tag relationship has a unique compound index on its actual fields', () => {
  const compoundIndex = TransactionTag.schema.indexes().find(
    ([keys]) => Object.keys(keys).length === 2
  );

  assert.ok(compoundIndex, 'Expected a compound transaction-tag index');
  assert.deepEqual(compoundIndex[0], { transaction: 1, tag: 1 });
  assert.equal(compoundIndex[1].unique, true);
});
