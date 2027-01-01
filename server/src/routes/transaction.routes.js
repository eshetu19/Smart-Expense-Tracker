import { Router } from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import upload from '../middlewares/upload.middleware.js';
import rateLimiter from '../middlewares/rateLimiter.middleware.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionsQuerySchema,
  transactionIdSchema,
  recentTransactionsQuerySchema,
  dateRangeQuerySchema,
  accountIdParamSchema,
  categoryIdParamSchema,
} from '../validations/transaction.validation.js';
import {
  transactionIdParamSchema,
  attachmentDownloadParamSchema,
  attachmentDeleteParamSchema,
} from '../validations/transactionAttachment.validation.js';
import * as transactionController from '../controllers/transaction.controller.js';
import * as transactionAttachmentController from '../controllers/transactionAttachment.controller.js';
import * as blobUploadController from '../controllers/blobUpload.controller.js';

const router = Router();

router.use(authMiddleware);

router.get(
  '/',
  validate(listTransactionsQuerySchema, 'query'),
  transactionController.list
);

router.post(
  '/',
  validate(createTransactionSchema),
  transactionController.create
);

router.get(
  '/recent',
  validate(recentTransactionsQuerySchema, 'query'),
  transactionController.recent
);

router.get(
  '/by-date-range',
  validate(dateRangeQuerySchema, 'query'),
  transactionController.byDateRange
);

router.get(
  '/by-account/:accountId',
  validate(accountIdParamSchema, 'params'),
  transactionController.byAccount
);

router.get(
  '/by-category/:categoryId',
  validate(categoryIdParamSchema, 'params'),
  transactionController.byCategory
);

router.post(
  '/:transactionId/attachments',
  validate(transactionIdParamSchema, 'params'),
  rateLimiter.uploadLimiter,
  upload.transactionAttachments,
  transactionAttachmentController.create
);

router.post(
  '/:transactionId/attachments/blob',
  validate(transactionIdParamSchema, 'params'),
  rateLimiter.uploadLimiter,
  blobUploadController.confirmTransactionAttachment
);

router.get(
  '/:transactionId/attachments',
  validate(transactionIdParamSchema, 'params'),
  transactionAttachmentController.list
);

router.get(
  '/:transactionId/attachments/:attachmentId/download',
  validate(attachmentDownloadParamSchema, 'params'),
  transactionAttachmentController.download
);

router.delete(
  '/:transactionId/attachments/:id',
  validate(attachmentDeleteParamSchema, 'params'),
  transactionAttachmentController.remove
);

router.get(
  '/:id',
  validate(transactionIdSchema, 'params'),
  transactionController.getById
);

router.patch(
  '/:id',
  validate(transactionIdSchema, 'params'),
  validate(updateTransactionSchema),
  transactionController.update
);

router.delete(
  '/:id',
  validate(transactionIdSchema, 'params'),
  transactionController.remove
);

export default router;
