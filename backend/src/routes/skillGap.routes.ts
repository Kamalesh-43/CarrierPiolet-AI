import { Router } from 'express';
import { analyzeSkillGap, getLatestReport, getHistory, deleteReport } from '../controllers/skillGap.controller';
import { validate } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/authenticate.middleware';
import { analyzeSkillGapSchema } from '../validators/skillGap.validation';

const router = Router();

router.use(authenticate); // Require auth for all skill gap routes

router.post('/analyze', validate(analyzeSkillGapSchema), analyzeSkillGap);
router.get('/report', getLatestReport);
router.get('/history', getHistory);
router.delete('/:id', deleteReport);

export default router;
