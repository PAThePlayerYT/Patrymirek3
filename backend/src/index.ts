import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import csurf from 'csurf';
import authRoutes from './routes/auth';
import { errorHandler } from './middleware/error';
import { protect } from './middleware/auth';
import { AppError } from './utils/appError';

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet()); // Sets various HTTP headers for security
app.use(express.json()); // Body parser for JSON requests
app.use(cookieParser()); // Cookie parser

// CORS Configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000', // Allow requests from your frontend
  credentials: true, // Allow cookies to be sent
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
};
app.use(cors(corsOptions));

// CSRF Protection
// CSRF token is expected in 'X-CSRF-Token' header for non-GET requests
// For production, ensure `cookie: { secure: true, httpOnly: true, sameSite: 'Lax' }`
const csrfProtection = csurf({ cookie: true });

// Apply CSRF protection to all routes that modify state
// We'll expose the CSRF token on a specific route for the frontend
app.get('/api/csrf-token', csrfProtection, (req: Request, res: Response) => {
  res.json({ csrfToken: req.csrfToken() });
});

// Apply CSRF protection to all routes except the CSRF token route
// Important: CSRF middleware must be applied AFTER `cookieParser()` and before body parsers for mutable methods
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.path === '/api/csrf-token') {
    return next();
  }
  csrfProtection(req, res, next);
});

// Routes
app.use('/api/auth', authRoutes);

// Example of a protected route
app.get('/api/protected', protect, (req: Request, res: Response) => {
  res.status(200).json({ message: 'This is a protected route!', user: (req as any).user });
});

// Handle undefined routes
app.all('*', (req: Request, res: Response, next: NextFunction) => {
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Frontend URL: ${process.env.FRONTEND_URL}`);
});
