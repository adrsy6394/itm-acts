import { Router } from 'express';
import { verifyToken, requireAdmin, requireFaculty } from '../middleware/authMiddleware.js';
import {
  createAssignments,
  reassign,
  unlock,
  myAssignments,
} from '../controllers/assignmentController.js';

const router = Router();

router.post('/', verifyToken, requireAdmin, createAssignments);
router.post('/reassign', verifyToken, requireAdmin, reassign);
router.post('/:id/unlock', verifyToken, requireAdmin, unlock);
router.get('/my', verifyToken, requireFaculty, myAssignments);

export default router;
