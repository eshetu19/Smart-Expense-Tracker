import { Router } from 'express';
import authMiddleware from '../middlewares/auth.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import upload from '../middlewares/upload.middleware.js';
import rateLimiter from '../middlewares/rateLimiter.middleware.js';
import {
  updateProfileSchema,
  changePasswordSchema,
} from '../validations/user.validation.js';
import * as userController from '../controllers/user.controller.js';
import * as blobUploadController from '../controllers/blobUpload.controller.js';

const router = Router();

router.use(authMiddleware);

router.get('/profile', userController.getMe);
router.patch('/profile', validate(updateProfileSchema), userController.updateProfile);
router.patch('/password', validate(changePasswordSchema), userController.changePassword);
router.put('/profile-picture', rateLimiter.uploadLimiter, upload.profilePicture, userController.updateAvatar);
router.put(
  '/profile-picture/blob',
  rateLimiter.uploadLimiter,
  blobUploadController.confirmProfilePicture
);

router.delete('/account', userController.deactivate);

export default router;
