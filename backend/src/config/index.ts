import dotenv from 'dotenv';
dotenv.config();

export const PORT = process.env.PORT || 5000;
export const NODE_ENV = process.env.NODE_ENV || 'development';
export const DATABASE_URL = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/mydb';
export const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey';
export const JWT_EXPIRE = process.env.JWT_EXPIRE || '1h';
export const COOKIE_EXPIRE = process.env.COOKIE_EXPIRE || '30d';
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
export const WEB_PUSH_VAPID_PUBLIC_KEY = process.env.WEB_PUSH_VAPID_PUBLIC_KEY || '';
export const WEB_PUSH_VAPID_PRIVATE_KEY = process.env.WEB_PUSH_VAPID_PRIVATE_KEY || '';
export const WEB_PUSH_EMAIL = process.env.WEB_PUSH_EMAIL || 'mailto:example@example.com';
