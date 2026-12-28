
import { z } from 'zod';
import {
  REPORT_TYPES,
  EXPORT_FORMATS,
  TRANSACTION_TYPES,
} from '../config/constants.js';

const objectIdField = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID format');

export const createReportRequestSchema = z
  .object({
    reportType: z.enum([
      REPORT_TYPES.CATEGORY_BREAKDOWN,
      REPORT_TYPES.MONTHLY_SUMMARY,
      REPORT_TYPES.CASH_FLOW,
    ], {
      error: (issue) => issue.input === undefined ? 'Report type is required' : 'Report type must be CATEGORY_BREAKDOWN, MONTHLY_SUMMARY, or CASH_FLOW',
    }),
    exportFormat: z.enum([EXPORT_FORMATS.PDF, EXPORT_FORMATS.CSV], {
      error: (issue) => issue.input === undefined ? 'Export format is required' : 'Export format must be PDF or CSV',
    }),
    filters: z
      .object({
        startDate: z
          .string({ error: 'Start date is required in filters' })
          .refine((v) => !isNaN(new Date(v).getTime()), 'Invalid start date'),
        endDate: z
          .string({ error: 'End date is required in filters' })
          .refine((v) => !isNaN(new Date(v).getTime()), 'Invalid end date'),
        transactionType: z.enum(Object.values(TRANSACTION_TYPES)).optional(),
      })
      .refine(
        (f) => new Date(f.endDate) >= new Date(f.startDate),
        {
          message: 'End date must be on or after start date',
          path: ['endDate'],
        }
      ),
  })
  .strict();


export const listReportsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
  reportType: z.enum(Object.values(REPORT_TYPES)).optional(),
  status: z.enum(['PENDING', 'PROCESSING', 'COMPLETED', 'FAILED']).optional(),
});


export const reportIdSchema = z.object({ id: objectIdField }).strict();


const reportRangeQueryShape = {
  startDate: z
    .string({ error: 'Start date is required' })
    .refine((v) => !isNaN(new Date(v).getTime()), 'Invalid start date'),
  endDate: z
    .string({ error: 'End date is required' })
    .refine((v) => !isNaN(new Date(v).getTime()), 'Invalid end date'),
};

const reportDateRangeRefinement = (data) =>
  new Date(data.startDate) <= new Date(data.endDate);

const reportDateRangeRefinementOptions = {
  message: 'End date must be on or after start date',
  path: ['endDate'],
};

export const reportRangeQuerySchema = z
  .object(reportRangeQueryShape)
  .refine(reportDateRangeRefinement, reportDateRangeRefinementOptions);

export const categoryBreakdownQuerySchema = z
  .object({
    ...reportRangeQueryShape,
    transactionType: z.enum(Object.values(TRANSACTION_TYPES)).optional(),
  })
  .refine(reportDateRangeRefinement, reportDateRangeRefinementOptions);


export const monthlySummaryQuerySchema = z.object({
  months: z.coerce.number().int().min(1).max(24).optional().default(6),
});


export const reportAccountIdParamSchema = z
  .object({ accountId: objectIdField })
  .strict();