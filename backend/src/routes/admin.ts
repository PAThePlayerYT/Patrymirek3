import { Router, Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../models/prisma';
import { protect, authorize } from '../middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

/**
 * @route GET /api/admin/users
 * @desc Get all users (Admin only)
 * @access Private/Admin
 */
router.get('/users', protect, authorize([UserRole.ADMIN]), async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
});

/**
 * @route PUT /api/admin/users/:id/role
 * @desc Update user role (Admin only)
 * @access Private/Admin
 */
router.put('/users/:id/role', protect, authorize([UserRole.ADMIN]), async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!Object.values(UserRole).includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid user role provided.' });
  }

  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

export default router;
