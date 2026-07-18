import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import { getWeeklyReports, generateReport } from '../controllers/report.controller';

const router = Router();

router.use(authenticate);

router.get('/weekly', getWeeklyReports);
// Endpoint to manually trigger a report generation (for testing/demo)
router.post('/weekly/generate', generateReport);

export default router;
