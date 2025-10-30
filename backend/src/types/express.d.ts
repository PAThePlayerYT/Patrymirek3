import { Request } from 'express';

declare module 'express' {
  export interface Request {
    userId?: string; // Add userId to the Request object
  }
}

// CustomRequest interface to ensure type safety for `req.userId`
export interface CustomRequest extends Request {
  userId?: string;
}
