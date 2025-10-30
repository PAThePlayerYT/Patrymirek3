/**
 * Custom error class for operational errors.
 * Extends native Error class to include a statusCode and status property.
 */
export class AppError extends Error {
  public statusCode: number;
  public status: string;
  public isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Indicates an error that we can predict and handle gracefully

    // Capture stack trace for debugging
    Error.captureStackTrace(this, this.constructor);
  }
}
