import { Router } from 'express';
import { register, login, getCurrentUser, logout, forgotPassword, resetPassword } from '../controllers/auth.controller';
import { validate } from '../middlewares/validate.middleware';
import { authenticate } from '../middlewares/authenticate.middleware';
import { registerSchema, loginSchema, forgotPasswordSchema, resetPasswordSchema } from '../validators/auth.validation';

const router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.post('/logout', logout);
router.get('/me', authenticate, getCurrentUser);
router.post('/forgot-password', validate(forgotPasswordSchema), forgotPassword);
router.post('/reset-password', validate(resetPasswordSchema), resetPassword);

// Note: Google OAuth routes are typically handled directly in app.ts or a separate oauth.routes.ts 
// that integrates directly with passport, but we've placed the service logic inside auth.service.ts

export default router;
