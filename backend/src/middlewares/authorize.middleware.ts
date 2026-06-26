import { Request, Response, NextFunction } from 'express';
import { createResponse } from '../utils/response.util';

export const authorize = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = (req as any).user;

    if (!user || !roles.includes(user.role)) {
      res.status(403).json(createResponse(false, 'Forbidden: Insufficient privileges'));
      return;
    }

    next();
  };
};
