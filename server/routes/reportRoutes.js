import { Router } from 'express';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import {
  getDashboardReport,
  getFacultyReport,
  getMonitoringList,
  exportReport,
  listAuditLogs,
} from '../controllers/reportController.js';

const router = Router();

router.use(verifyToken, requireAdmin);

router.get('/dashboard', getDashboardReport);
router.get('/faculty', getFacultyReport);
router.get('/monitoring', getMonitoringList);
router.get('/export', exportReport);
router.get('/audit-logs', listAuditLogs);

export default router;
