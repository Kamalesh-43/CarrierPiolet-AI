import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import {
  searchJobs,
  getRecommendations,
  getSavedJobs,
  saveJob,
  removeSavedJob,
  getHistory
} from '../controllers/job.controller';

const router = Router();

router.post('/search', searchJobs);
router.get('/recommendations', authenticate, getRecommendations);
router.get('/saved', authenticate, getSavedJobs);
router.post('/save', authenticate, saveJob);
router.delete('/saved/:id', authenticate, removeSavedJob);
router.get('/history', authenticate, getHistory);

export default router;
