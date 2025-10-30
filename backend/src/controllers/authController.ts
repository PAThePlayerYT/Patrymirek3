import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../models/prisma';
import { AppError } from '../utils/appError';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

const signToken = (id: string) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

const createSendToken = (user: any, statusCode: number, res: Response) => {
  const token = signToken(user.id);

  // Set JWT as a secure, httpOnly cookie
  const cookieOptions = {
    expires: new Date(Date.now() + (parseInt(JWT_EXPIRES_IN) * 60 * 60 * 1000)), // Convert hours to milliseconds
    httpOnly: true, // Prevents client-side JavaScript from accessing the cookie
    secure: process.env.NODE_ENV === 'production', // Only send cookie over HTTPS in production
    sameSite: 'Lax' as const, // Protects against CSRF attacks
  };

  res.cookie('jwt', token, cookieOptions);

  // Remove password from output
  user.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      user,
    },
  });
};

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return next(new AppError('Please provide name, email, and password', 400));
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12); // Salt round of 12

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
    });

    createSendToken(newUser, 201, res);
  } catch (error: any) {
    if (error.code === 'P2002' && error.meta?.target?.includes('email')) {
        return next(new AppError('User with that email already exists.', 409));
    }
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError('Please provide email and password', 400));
    }

    // 1. Check if user exists and password is correct
    const user = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    // 2. If everything is ok, send token to client
    createSendToken(user, 200, res);
  } catch (error) {
    next(error);
  }
};
