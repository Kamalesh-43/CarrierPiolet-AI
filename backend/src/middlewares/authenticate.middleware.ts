import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';
import { createResponse } from '../utils/response.util';

export interface AuthRequest extends Request {
  user?: any;
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  try {
    const authHeader = req.headers.authorization;
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      res.status(401).json(createResponse(false, 'Unauthorized access: No token provided'));
      return;
    }

    const decoded = verifyToken(token);
    (req as any).user = decoded; // Attach user payload to request
    next();
  } catch (error: any) {
    res.status(401).json(createResponse(false, 'Unauthorized access: Invalid or expired token'));
  }
};
