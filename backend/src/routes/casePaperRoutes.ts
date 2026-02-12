import { Router } from 'express';
import * as casePaperController from '../controllers/casePaperController';
import { validateRequest } from '../middleware/validation';
import { casePaperCreateSchema, casePaperUpdateSchema } from '../utils/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All routes are protected
router.use(authMiddleware);

// Case paper CRUD
router.post('/', validateRequest(casePaperCreateSchema), casePaperController.createCasePaper);
router.get('/:casePaperId', casePaperController.getCasePaper);
router.put(
  '/:casePaperId',
  validateRequest(casePaperUpdateSchema),
  casePaperController.updateCasePaper
);
router.delete('/:casePaperId', casePaperController.deleteCasePaper);

// Get case paper by visit
router.get('/visit/:visitId', casePaperController.getCasePaperByVisit);

// Get case paper history for patient
router.get('/patient/:patientId/history', casePaperController.getCasePaperHistory);

// Generate PDF
router.post('/:casePaperId/generate-pdf', casePaperController.generatePDF);

export default router;
