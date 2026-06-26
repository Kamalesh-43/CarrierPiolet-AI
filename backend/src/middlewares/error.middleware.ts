import { Request, Response, NextFunction } from 'express';
import { createResponse } from '../utils/response.util';
import { config } from '../config/env';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json(
    createResponse(
      false,
      message,
      config.env === 'development' ? { stack: err.stack } : undefined
    )
  );
};
