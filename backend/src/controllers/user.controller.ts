import { Request, Response, NextFunction } from 'express';
import { formatUserForResponse } from '../auth/auth.service';

/**
 * @desc Get user profile (protected)
 * @route GET /api/users/profile
 * @access Private
 */
export const getUserProfile = async (req: Request, res: Response, next: NextFunction) => {
  try {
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
