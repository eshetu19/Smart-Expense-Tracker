import { Router } from 'express';
import rateLimiter from '../middlewares/rateLimiter.middleware.js';
import * as blobUploadController from '../controllers/blobUpload.controller.js';

const router = Router();

router.post(
  '/public',
  rateLimiter.uploadLimiter,
  blobUploadController.handlePublicUpload
);

router.post(
  '/private',
  rateLimiter.uploadLimiter,
  blobUploadController.handlePrivateUpload
);

export default router;
