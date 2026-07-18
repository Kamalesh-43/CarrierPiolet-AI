import { Router } from 'express';
import { getResume, generateResume, updateResume, getTemplates } from '../controllers/resumeBuilder.controller';
import { authenticate } from '../middlewares/authenticate.middleware';

const router = Router();

router.get('/', authenticate, getResume);
router.post('/generate', authenticate, generateResume);
router.put('/update', authenticate, updateResume);
router.get('/templates', getTemplates);

export default router;
