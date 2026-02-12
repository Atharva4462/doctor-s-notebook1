import { Router } from 'express';
import * as fileController from '../controllers/fileController';
import { authMiddleware } from '../middleware/auth';
import multer from 'multer';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

// All routes are protected
router.use(authMiddleware);

// Patient file upload
router.post(
  '/patient/:patientId',
  upload.single('file'),
  fileController.uploadPatientFile
);

// Get patient files
router.get('/patient/:patientId', fileController.getPatientFiles);

// Delete patient file
router.delete('/:fileId', fileController.deletePatientFile);

// Upload handwriting image (for case paper)
router.post(
  '/handwriting/upload',
  upload.single('image'),
  fileController.uploadHandwritingImage
);

export default router;
