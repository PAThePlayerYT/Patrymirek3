import { User } from '@prisma/client';
import jwt from 'jsonwebtoken';
import config from '../config';

/**
 * Generates a JWT token for the given user ID.
 * @param id - The user ID.
 * @returns The generated JWT token.
 */
export const generateToken = (id: string): string => {
  return jwt.sign({ id }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

/**
 * Sets an HTTP-only JWT cookie on the response.
 * @param res - The Express response object.
 * @param token - The JWT token to set.
 */
export const setAuthCookie = (res: any, token: string) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Use secure in production
    sameSite: 'Lax', // 'Strict' or 'Lax' recommended for CSRF protection
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
  });
};

/**
 * Clears the authentication cookie.
 * @param res - The Express response object.
 */
export const clearAuthCookie = (res: any) => {
  res.cookie('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'Lax',
    expires: new Date(0), // Expire the cookie immediately
  });
};

/**
 * Formats a user object for public display, removing sensitive information.
 * @param user - The user object from Prisma.
 * @returns A user object with only public fields.
 */
export const formatUserForResponse = (user: User) => {
  const { password, ...userWithoutPassword } = user;
  return userWithoutPassword;
};
