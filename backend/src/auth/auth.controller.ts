import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import prisma from '../models/prisma';
import { generateToken, setAuthCookie, clearAuthCookie, formatUserForResponse } from './auth.service';
import passport from 'passport';

// Zod schemas for input validation
const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'), // Password might be short for testing, but should be min 6 in production
});

/**
 * @desc Register a new user
 * @route POST /api/auth/register
 * @access Public
 */
export const registerUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);
    const { email, password, firstName, lastName } = validatedData;

    const userExists = await prisma.user.findUnique({ where: { email } });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
      },
    });

    const token = generateToken(newUser.id);
    setAuthCookie(res, token);

    res.status(201).json({
      message: 'User registered successfully',
      user: formatUserForResponse(newUser),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Authenticate user & get token
 * @route POST /api/auth/login
 * @access Public
 */
export const loginUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);
    const { email, password } = validatedData;

    // Passport local strategy handles authentication
    passport.authenticate('local', (err: any, user: any, info: any) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.status(401).json({ message: info.message || 'Invalid credentials' });
      }

      // If authentication is successful, generate token and set cookie
      const token = generateToken(user.id);
      setAuthCookie(res, token);

      res.status(200).json({
        message: 'Logged in successfully',
        user: formatUserForResponse(user),
      });
    })(req, res, next);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Get current user profile (protected)
 * @route GET /api/auth/me
 * @access Private
 */
export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // User object is attached by protect middleware or passport JWT strategy
    if (req.user) {
      res.status(200).json({
        user: formatUserForResponse(req.user),
      });
    } else {
      res.status(401).json({ message: 'Not authenticated' });
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc Log out user (clear cookie)
 * @route GET /api/auth/logout
 * @access Private
 */
export const logoutUser = (req: Request, res: Response) => {
  clearAuthCookie(res);
  res.status(200).json({ message: 'Logged out successfully' });
};

/**
 * @desc Initiates Google OAuth2 authentication flow
 * @route GET /api/auth/google
 * @access Public
 */
export const googleAuth = passport.authenticate('google', { scope: ['profile', 'email'] });

/**
 * @desc Google OAuth2 callback, handles successful authentication
 * @route GET /api/auth/google/callback
 * @access Public
 */
export const googleAuthCallback = (req: Request, res: Response, next: NextFunction) => {
  passport.authenticate('google', (err: any, user: any, info: any) => {
    if (err) {
      console.error('Google OAuth error:', err);
      // Redirect to frontend with error
      return res.redirect(`${config.frontendUrl}/login?error=GoogleAuthFailed`);
    }
    if (!user) {
      console.warn('Google OAuth failed, no user:', info);
      // Redirect to frontend with error
      return res.redirect(`${config.frontendUrl}/login?error=GoogleAuthFailed`);
    }

    // If authentication is successful, generate token and set cookie
    const token = generateToken(user.id);
    setAuthCookie(res, token);

    // Redirect to frontend dashboard or home page
    res.redirect(`${config.frontendUrl}/dashboard`);
  })(req, res, next);
};
