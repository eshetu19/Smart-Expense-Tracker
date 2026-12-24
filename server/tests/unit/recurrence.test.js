import test from 'node:test';
import assert from 'node:assert/strict';
import { PERIODS } from '../../src/config/constants.js';
import { computeNextDate, advanceToFuture } from '../../src/utils/recurrence.js';

test('monthly recurrence preserves the original day across short months', () => {
  const anchor = new Date('2026-01-31T00:00:00.000Z');
  const february = computeNextDate(anchor, PERIODS.MONTHLY, anchor);
  const march = computeNextDate(february, PERIODS.MONTHLY, anchor);

  assert.equal(february.toISOString(), '2026-02-28T00:00:00.000Z');
  assert.equal(march.toISOString(), '2026-03-31T00:00:00.000Z');
});

test('yearly recurrence clamps leap day and returns to leap day when possible', () => {
  const anchor = new Date('2024-02-29T00:00:00.000Z');
  const nextYear = computeNextDate(anchor, PERIODS.YEARLY, anchor);
  const yearAfter = computeNextDate(nextYear, PERIODS.YEARLY, anchor);
  const leapYear = computeNextDate(yearAfter, PERIODS.YEARLY, anchor);
  const nextLeapYear = computeNextDate(leapYear, PERIODS.YEARLY, anchor);

  assert.equal(nextYear.toISOString(), '2025-02-28T00:00:00.000Z');
  assert.equal(nextLeapYear.toISOString(), '2028-02-29T00:00:00.000Z');
});

test('advanceToFuture skips past occurrences without changing the anchor day', () => {
  const anchor = new Date('2026-01-31T00:00:00.000Z');
  const now = new Date('2026-02-28T12:00:00.000Z');
  const next = advanceToFuture(anchor, PERIODS.MONTHLY, now, anchor);

  assert.equal(next.toISOString(), '2026-03-31T00:00:00.000Z');
});
