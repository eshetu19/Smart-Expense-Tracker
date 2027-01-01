import { Router } from 'express';
import * as blobUploadController from '../controllers/blobUpload.controller.js';

const router = Router();

router.post('/public', blobUploadController.handlePublicUpload);
router.post('/private', blobUploadController.handlePrivateUpload);

export default router;
