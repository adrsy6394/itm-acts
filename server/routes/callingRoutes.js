import { Router } from 'express';
import { verifyToken, requireFaculty } from '../middleware/authMiddleware.js';
import {
  nextStudent,
  saveCallResult,
  history,
  followUps,
  performance,
} from '../controllers/callingController.js';

const router = Router();

router.use(verifyToken, requireFaculty);

router.get('/next', nextStudent);
router.post('/result', saveCallResult);
router.get('/history', history);
router.get('/follow-ups', followUps);
router.get('/performance', performance);

export default router;
