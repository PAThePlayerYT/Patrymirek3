import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { protect } from '../middleware/auth.middleware';

const router = Router();

// Public routes
router.post('/register', authController.registerUser);
router.post('/login', authController.loginUser);
// TODO: Implement OAuth2 login routes (e.g., /google, /github/callback)

// Protected route example (e.g., for fetching user profile)
router.get('/profile', protect, authController.getProfile);

export default router;
