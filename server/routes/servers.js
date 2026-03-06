import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getAllServers, getServerById, createServer,
  updateServer, deleteServer, testConnection
} from '../controllers/serverController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getAllServers);
router.get('/:id', getServerById);
router.post('/', createServer);
router.put('/:id', updateServer);
router.delete('/:id', deleteServer);
router.post('/:id/test', testConnection);

export default router;
