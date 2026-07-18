import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import {
  getCourses,
  getUserCourses,
  updateCourseProgress,
  toggleCourseBookmark
} from '../controllers/learning.controller';

const router = Router();

router.get('/courses', getCourses);
router.get('/progress', authenticate, getUserCourses);
router.post('/progress', authenticate, updateCourseProgress);
router.post('/bookmark', authenticate, toggleCourseBookmark);

export default router;
