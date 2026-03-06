import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getEmails, getEmailById, markAsRead,
  toggleStar, deleteEmail
} from '../controllers/emailController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getEmails);
router.get('/:id', getEmailById);
router.put('/:id/read', markAsRead);
router.put('/:id/star', toggleStar);
router.delete('/:id', deleteEmail);

export default router;
