import express from 'express';
import {
  registerUser,
  loginUser,
  getMe,
  logoutUser,
  googleAuth,
  googleAuthCallback,
} from './auth.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.get('/logout', protect, logoutUser);

// Google OAuth routes
router.get('/google', googleAuth);
router.get('/google/callback', googleAuthCallback);

export default router;
