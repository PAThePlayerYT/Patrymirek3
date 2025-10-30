import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import config from './config';
import apiRoutes from './routes';
import { notFound, errorHandler } from './middleware/error.middleware';
import './auth/passport'; // Initialize passport strategies

const app = express();

// Middleware
app.use(express.json()); // Body parser for JSON
app.use(express.urlencoded({ extended: true })); // Body parser for URL-encoded data
app.use(cookieParser()); // Cookie parser

// CORS configuration
const corsOptions = {
  origin: config.frontendUrl, // Allow requests from your frontend URL
  credentials: true, // Allow cookies to be sent
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};
app.use(cors(corsOptions));

// Passport initialization
app.use(passport.initialize());

// API Routes
app.use('/api', apiRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

export default app;
