import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';
import { createResponse } from '../utils/response.util';

const authService = new AuthService();

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user, token } = await authService.register(req.body);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(201).json(createResponse(true, 'User registered successfully', { user, token }));
  } catch (error: any) {
    if (error.message === 'DUPLICATE_EMAIL') {
      res.status(409).json({ success: false, message: 'Email already in use', errors: [] });
    } else {
      next(error);
    }
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { user, token } = await authService.login(req.body);
    res.cookie('token', token, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    res.status(200).json(createResponse(true, 'Login successful', { user, token }));
  } catch (error: any) {
    if (error.message === 'INVALID_CREDENTIALS') {
      res.status(401).json({ success: false, message: 'Invalid email or password', errors: [] });
    } else {
      next(error);
    }
  }
};

export const getCurrentUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const user = await authService.getCurrentUser(userId);
    res.status(200).json(createResponse(true, 'User fetched successfully', user));
  } catch (error) {
    next(error);
  }
};

export const logout = (req: Request, res: Response): void => {
  res.clearCookie('token');
  res.status(200).json(createResponse(true, 'Logged out successfully'));
};

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await authService.forgotPassword(req.body.email);
    res.status(200).json(createResponse(true, 'If an account exists, a reset link was sent'));
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    res.status(200).json(createResponse(true, 'Password has been reset successfully'));
  } catch (error: any) {
    if (error.message === 'INVALID_TOKEN') {
      res.status(400).json({ success: false, message: 'Invalid or expired token', errors: [] });
    } else {
      next(error);
    }
  }
};
