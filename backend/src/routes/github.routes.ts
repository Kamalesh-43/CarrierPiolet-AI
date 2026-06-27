import { Router } from 'express';
import { analyzeGithub, getGithubHistory, getGithubReport, deleteGithubAnalysis } from '../controllers/github.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { validate } from '../middlewares/validate.middleware';
import { analyzeGithubSchema } from '../validators/github.validation';

const router = Router();

// Apply auth middleware to all github routes
router.use(authenticate);

router.post('/analyze', validate(analyzeGithubSchema), analyzeGithub);
router.get('/report', getGithubReport);
router.get('/history', getGithubHistory);
router.delete('/:id', deleteGithubAnalysis);

export default router;
