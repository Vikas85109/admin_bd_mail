import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import {
  getAllDomains, getDomainById, createDomain,
  updateDomain, deleteDomain
} from '../controllers/domainController.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getAllDomains);
router.get('/:id', getDomainById);
router.post('/', createDomain);
router.put('/:id', updateDomain);
router.delete('/:id', deleteDomain);

export default router;
