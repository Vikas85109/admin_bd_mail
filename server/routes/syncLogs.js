import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { getSyncLogs } from '../controllers/emailController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getSyncLogs);

export default router;
