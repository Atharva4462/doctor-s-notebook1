import { Router } from 'express';
import * as templateController from '../controllers/templateController';
import { validateRequest } from '../middleware/validation';
import { templateCreateSchema, templateUpdateSchema } from '../utils/validation';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All routes are protected
router.use(authMiddleware);

// Template CRUD
router.post('/', validateRequest(templateCreateSchema), templateController.createTemplate);
router.get('/', templateController.listTemplates);
router.get('/:templateId', templateController.getTemplate);
router.get('/:templateId/render', templateController.renderTemplate);
router.put(
  '/:templateId',
  validateRequest(templateUpdateSchema),
  templateController.updateTemplate
);
router.delete('/:templateId', templateController.deleteTemplate);

export default router;
