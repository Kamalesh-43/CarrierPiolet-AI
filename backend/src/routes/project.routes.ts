import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import * as projectController from '../controllers/project.controller';

const router = Router();

// Apply auth middleware to all project routes
router.use(authenticate);

router.post('/recommend', projectController.generateRecommendations);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProjectById);
router.delete('/:id', projectController.deleteProject);
router.patch('/:id/status', projectController.updateProjectStatus);

export default router;
