import { Router } from 'express';
import * as visitController from '../controllers/visitController';
import { validateRequest } from '../middleware/validation';
import { visitCreateSchema, visitUpdateSchema } from '../utils/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All routes are protected
router.use(authMiddleware);

// Visit CRUD
router.post('/', validateRequest(visitCreateSchema), visitController.createVisit);
router.get('/:visitId', visitController.getVisit);
router.put(
  '/:visitId',
  validateRequest(visitUpdateSchema),
  visitController.updateVisit
);
router.delete('/:visitId', visitController.deleteVisit);

// Get visits by patient
router.get('/patient/:patientId', visitController.listVisitsByPatient);

export default router;
