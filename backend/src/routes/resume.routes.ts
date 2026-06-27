import { Router } from 'express';
import { uploadResume, getResumeHistory, getResumeReport, deleteResume } from '../controllers/resume.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { uploadMiddleware } from '../middlewares/upload.middleware';
import { validate } from '../middlewares/validate.middleware';
import { resumeUploadSchema } from '../validators/resume.validation';

const router = Router();

// Apply auth middleware to all resume routes
router.use(authenticate);

router.post('/upload', uploadMiddleware.single('file'), validate(resumeUploadSchema), uploadResume);
router.get('/report', getResumeReport);
router.get('/history', getResumeHistory);
router.delete('/:id', deleteResume);

export default router;
