import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getAllEmailAccounts, getEmailAccountById, createEmailAccount,
  updateEmailAccount, deleteEmailAccount
} from '../controllers/emailAccountController.js';
import { triggerManualSync } from '../services/imapSync.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getAllEmailAccounts);
router.get('/:id', getEmailAccountById);
router.post('/', createEmailAccount);
router.put('/:id', updateEmailAccount);
router.delete('/:id', deleteEmailAccount);

// Manual sync trigger
router.post('/:id/sync', async (req, res) => {
  try {
    const io = req.app.get('io');
    await triggerManualSync(req.params.id, io);
    res.json({ message: 'Sync completed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
