import { Request, Response, NextFunction } from 'express';

// Centralized error handling middleware
export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message,
    // Only send stack trace in development mode
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};
