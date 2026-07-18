import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import {
  getSettings,
  updateProfile,
  changePassword,
  updatePreferences,
  deleteAccount
} from '../controllers/settings.controller';

const router = Router();

router.use(authenticate);

router.get('/', getSettings);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.put('/preferences', updatePreferences);
router.delete('/account', deleteAccount);

export default router;
