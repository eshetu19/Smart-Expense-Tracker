import crypto from 'node:crypto';
import config from '../config/index.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import recurringTransactionJob from '../jobs/recurringTransaction.job.js';
import budgetRenewalJob from '../jobs/budgetRenewal.job.js';
import reportGenerationJob from '../jobs/reportGeneration.job.js';
import reportCleanupJob from '../jobs/reportCleanup.job.js';

const jobsByMode = {
  frequent: [
    { name: 'recurringTransactions', handler: recurringTransactionJob },
    { name: 'reportGeneration', handler: reportGenerationJob },
  ],
  daily: [
    { name: 'budgetRenewal', handler: budgetRenewalJob },
    { name: 'reportCleanup', handler: reportCleanupJob },
  ],
};

export const run = asyncHandler(async (req, res) => {
  const expectedSecret = config.cron.secret;
  const suppliedSecret = req.get('x-cron-secret') || '';

  if (!expectedSecret || expectedSecret.length < 32) {
    throw ApiError.internal('Scheduled job authentication is not configured');
  }

  const expected = Buffer.from(expectedSecret);
  const supplied = Buffer.from(suppliedSecret);

  if (
    expected.length !== supplied.length ||
    !crypto.timingSafeEqual(expected, supplied)
  ) {
    throw ApiError.unauthorized('Invalid scheduled job credential');
  }

  const mode = req.body?.mode;
  const selectedJobs = jobsByMode[mode];

  if (!selectedJobs) {
    throw ApiError.badRequest('Job mode must be frequent or daily');
  }

  const results = [];

  for (const job of selectedJobs) {
    const outcome = await job.handler.run();
    results.push({
      name: job.name,
      completed: outcome?.success !== false,
    });
  }

  const hasFailures = results.some((result) => !result.completed);
  const statusCode = hasFailures ? 500 : 200;

  res.status(statusCode).json(
    new ApiResponse(
      statusCode,
      { mode, jobs: results },
      hasFailures ? 'One or more scheduled jobs failed' : 'Scheduled jobs completed'
    )
  );
});
