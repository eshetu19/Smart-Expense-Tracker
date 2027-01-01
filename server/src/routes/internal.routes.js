import { Router } from 'express';
import * as internalController from '../controllers/internal.controller.js';

const router = Router();

router.post('/jobs/run', internalController.run);

export default router;
