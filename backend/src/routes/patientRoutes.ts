import { Router } from 'express';
import * as patientController from '../controllers/patientController';
import { validateRequest } from '../middleware/validation';
import { patientCreateSchema, patientUpdateSchema } from '../utils/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All routes are protected
router.use(authMiddleware);

// CRUD operations
router.post('/', validateRequest(patientCreateSchema), patientController.createPatient);
router.get('/', patientController.listPatients);
router.get('/:patientId', patientController.getPatient);
router.put(
  '/:patientId',
  validateRequest(patientUpdateSchema),
  patientController.updatePatient
);
router.delete('/:patientId', patientController.deletePatient);

export default router;
