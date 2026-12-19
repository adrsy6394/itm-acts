import { Router } from 'express';
import multer from 'multer';
import { verifyToken, requireAdmin } from '../middleware/authMiddleware.js';
import {
  downloadTemplate,
  previewImport,
  confirmImport,
  listImportBatches,
  getBatchErrors,
  deleteImportBatch,
} from '../controllers/importController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const name = (file.originalname || '').toLowerCase();
    if (name.endsWith('.xlsx') || name.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only .xlsx and .csv files are allowed'));
    }
  },
});

const router = Router();

router.use(verifyToken, requireAdmin);

router.get('/template', downloadTemplate);
router.post('/preview', upload.single('file'), previewImport);
router.post('/confirm', confirmImport);
router.get('/batches', listImportBatches);
router.get('/batches/:id/errors', getBatchErrors);
router.delete('/batches/:id', deleteImportBatch);

export default router;
