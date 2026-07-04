import { Router } from 'express';
import { 
  calculateReadiness, 
  getReadiness, 
  getReadinessHistory 
} from '../controllers/jobReadiness.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { validate } from '../middlewares/validate.middleware';
import { calculateReadinessSchema } from '../validators/jobReadiness.validation';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticate);

// Calculate new readiness score
router.post('/calculate', validate(calculateReadinessSchema), calculateReadiness);

// Get latest readiness score and report
router.get('/', getReadiness);

// Get readiness history
router.get('/history', getReadinessHistory);

export default router;
