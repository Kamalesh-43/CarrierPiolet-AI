import { Request, Response } from 'express';
import { sendEmail, sendPasswordResetEmail, sendWelcomeEmail } from '../services/email.service';
import { createResponse } from '../utils/response.util';

export const sendTestEmail = async (req: Request, res: Response) => {
  try {
    const { to, subject, html } = req.body;
    if (!to || !subject || !html) {
      return res.status(400).json(createResponse(false, 'Missing required fields'));
    }
    const success = await sendEmail(to, subject, html);
    if (success) {
      return res.status(200).json(createResponse(true, 'Email sent successfully'));
    } else {
      return res.status(500).json(createResponse(false, 'Failed to send email'));
    }
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  try {
    const { token } = req.body;
    // Implementation for verifying email token
    return res.status(200).json(createResponse(true, 'Email verified successfully'));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    // Dummy token generation for testing
    const resetToken = 'dummy-reset-token';
    const success = await sendPasswordResetEmail(email, resetToken);
    
    if (success) {
      return res.status(200).json(createResponse(true, 'Password reset email sent'));
    } else {
      return res.status(500).json(createResponse(false, 'Failed to send password reset email'));
    }
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};
