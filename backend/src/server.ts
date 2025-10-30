import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import { connectDB } from './models/prisma';
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import taskRoutes from './routes/task';
import adminRoutes from './routes/admin'; // New import
import exportRoutes from './routes/export'; // New import
import notificationRoutes from './routes/notifications'; // New import
import { errorHandler } from './middleware/error';
import { NODE_ENV, PORT } from './config';

// Load environment variables
dotenv.config();

const app = express();

// Connect to database
connectDB();

// Middleware
app.use(express.json()); // Body parser for JSON
app.use(cookieParser()); // Cookie parser
app.use(helmet()); // Set security headers
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

if (NODE_ENV === 'development') {
  app.use(morgan('dev')); // Logger in development mode
}

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/admin', adminRoutes); // New route
app.use('/api/export', exportRoutes); // New route
app.use('/api/notifications', notificationRoutes); // New route

// Error handling middleware
app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server running in ${NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: any, promise) => {
  console.error(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
