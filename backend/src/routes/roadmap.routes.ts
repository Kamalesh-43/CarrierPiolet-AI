import { Router } from 'express';
import { RoadmapController } from '../controllers/roadmap.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { validate } from '../middlewares/validate.middleware';
import { generateRoadmapSchema, updateRoadmapProgressSchema } from '../validators/roadmap.validation';

const router = Router();
const roadmapController = new RoadmapController();

router.use(authenticate);

router.post(
  '/generate',
  validate(generateRoadmapSchema),
  roadmapController.generateRoadmap
);

router.get('/', roadmapController.getRoadmaps);

router.get('/:id', roadmapController.getRoadmapById);

router.patch(
  '/:id/progress',
  validate(updateRoadmapProgressSchema),
  roadmapController.updateProgress
);

router.delete('/:id', roadmapController.deleteRoadmap);

export default router;
