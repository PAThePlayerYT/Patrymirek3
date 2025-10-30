import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/appError';

/**
 * Global error handling middleware.
 * Sends a structured error response to the client.
 */
export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  // Default error values
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Log error in development for debugging
  if (process.env.NODE_ENV === 'development') {
    console.error('ERROR 💥', err);
  }

  // Send error response
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    // In development, send full error details for debugging
    ...(process.env.NODE_ENV === 'development' && { error: err, stack: err.stack }),
  });
};
