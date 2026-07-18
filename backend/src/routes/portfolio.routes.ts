import { Router } from 'express';
import { getPortfolio, generatePortfolio, updatePortfolio, getThemes } from '../controllers/portfolio.controller';
import { authenticate } from '../middlewares/authenticate.middleware';

const router = Router();

router.get('/', authenticate, getPortfolio);
router.post('/generate', authenticate, generatePortfolio);
router.put('/update', authenticate, updatePortfolio);
router.get('/themes', getThemes);

export default router;
