import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import {
  startInterview,
  answerQuestion,
  endInterview,
  getHistory,
  getSessionDetails
} from '../controllers/interview.controller';

const router = Router();

router.post('/start', authenticate, startInterview);
router.post('/answer', authenticate, answerQuestion);
router.post('/end', authenticate, endInterview);
router.get('/history', authenticate, getHistory);
router.get('/session/:id', authenticate, getSessionDetails);

export default router;
