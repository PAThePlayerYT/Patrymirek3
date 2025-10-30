import express from 'express';
import authRoutes from '../auth/auth.routes';
import userRoutes from './user.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);

router.get('/', (req, res) => {
  res.send('API is running...');
});

export default router;
