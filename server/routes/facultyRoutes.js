import { Router } from 'express';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import {
  createFaculty,
  listFaculty,
  updateFaculty,
} from '../controllers/facultyController.js';

const router = Router();

router.use(verifyToken, requireAdmin);

router.post('/', createFaculty);
router.get('/', listFaculty);
router.put('/:id', updateFaculty);

export default router;
