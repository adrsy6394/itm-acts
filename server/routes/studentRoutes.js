import { Router } from 'express';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import {
  listStudents,
  getStudentDetail,
  updateStudent,
} from '../controllers/studentController.js';

const router = Router();

router.use(verifyToken, requireAdmin);

router.get('/', listStudents);
router.get('/:id', getStudentDetail);
router.put('/:id', updateStudent);

export default router;
