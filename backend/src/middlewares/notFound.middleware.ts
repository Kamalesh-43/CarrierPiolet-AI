import { Request, Response, NextFunction } from 'express';
import { createResponse } from '../utils/response.util';

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json(
    createResponse(false, `Resource not found: ${req.method} ${req.originalUrl}`)
  );
};
