import { Router } from 'express';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import {
  listDistricts,
  createDistrict,
  updateDistrict,
  listAreas,
  createArea,
  updateArea,
  listSchools,
  createSchool,
  updateSchool,
} from '../controllers/masterDataController.js';

const router = Router();

router.use(verifyToken, requireAdmin);

router.get('/districts', listDistricts);
router.post('/districts', createDistrict);
router.put('/districts/:id', updateDistrict);

router.get('/areas', listAreas);
router.post('/areas', createArea);
router.put('/areas/:id', updateArea);

router.get('/schools', listSchools);
router.post('/schools', createSchool);
router.put('/schools/:id', updateSchool);

export default router;
