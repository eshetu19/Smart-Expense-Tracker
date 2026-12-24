import ApiError from './ApiError.js';
import { PERIODS } from '../config/constants.js';

export const computeNextDate = (baseDate, frequency, anchorDate = baseDate) => {
  const next = new Date(baseDate);
  const anchor = new Date(anchorDate);

  switch (frequency) {
    case PERIODS.DAILY:
      next.setUTCDate(next.getUTCDate() + 1);
      break;
    case PERIODS.WEEKLY:
      next.setUTCDate(next.getUTCDate() + 7);
      break;
    case PERIODS.MONTHLY: {
      next.setUTCDate(1);
      next.setUTCMonth(next.getUTCMonth() + 1);
      const lastDay = new Date(
        Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)
      ).getUTCDate();
      next.setUTCDate(Math.min(anchor.getUTCDate(), lastDay));
      break;
    }
    case PERIODS.YEARLY: {
      next.setUTCDate(1);
      next.setUTCFullYear(next.getUTCFullYear() + 1);
      next.setUTCMonth(anchor.getUTCMonth());
      const lastDay = new Date(
        Date.UTC(next.getUTCFullYear(), anchor.getUTCMonth() + 1, 0)
      ).getUTCDate();
      next.setUTCDate(Math.min(anchor.getUTCDate(), lastDay));
      break;
    }
    default:
      throw ApiError.badRequest(`Unknown frequency: ${frequency}`);
  }

  return next;
};

export const advanceToFuture = (
  baseDate,
  frequency,
  now = new Date(),
  anchorDate = baseDate
) => {
  let next = new Date(baseDate);
  let safety = 0;

  while (next <= now) {
    next = computeNextDate(next, frequency, anchorDate);
    safety += 1;

    if (safety > 10000) {
      throw ApiError.internal('Recurring schedule advanced too far');
    }
  }

  return next;
};
