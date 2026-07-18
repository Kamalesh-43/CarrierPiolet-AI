import { Router } from 'express';
import { sendTestEmail, verifyEmail, requestPasswordReset } from '../controllers/email.controller';

const router = Router();

// Endpoint for admin to send custom emails
router.post('/send', sendTestEmail);

// Endpoint for email verification
router.post('/verify', verifyEmail);

// Endpoint to request a password reset email
router.post('/reset-password', requestPasswordReset);

export default router;
