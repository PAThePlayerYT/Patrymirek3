import { Router, Request, Response, NextFunction } from 'express';
import webpush from 'web-push';
import { protect } from '../middleware/auth';
import { prisma } from '../models/prisma';
import { WEB_PUSH_VAPID_PUBLIC_KEY, WEB_PUSH_VAPID_PRIVATE_KEY, WEB_PUSH_EMAIL } from '../config';

const router = Router();

// Configure web-push
webpush.setVapidDetails(
  `mailto:${WEB_PUSH_EMAIL}`,
  WEB_PUSH_VAPID_PUBLIC_KEY,
  WEB_PUSH_VAPID_PRIVATE_KEY
);

/**
 * @route POST /api/notifications/subscribe
 * @desc Subscribe for push notifications
 * @access Private
 */
router.post('/subscribe', protect, async (req: Request, res: Response, next: NextFunction) => {
  const subscription = req.body;
  const userId = (req as any).user.id;

  try {
    // Store the subscription object in your database associated with the user
    // This example simply stores it, in a real app you might want to handle multiple subscriptions per user
    await prisma.user.update({
      where: { id: userId },
      data: {
        webPushSubscription: JSON.stringify(subscription),
      },
    });

    res.status(201).json({ success: true, message: 'Subscription saved.' });
  } catch (error) {
    console.error('Error saving subscription:', error);
    next(error);
  }
});

/**
 * @route GET /api/notifications/vapid-public-key
 * @desc Get VAPID public key for frontend
 * @access Public
 */
router.get('/vapid-public-key', (req: Request, res: Response) => {
  res.status(200).json({ publicKey: WEB_PUSH_VAPID_PUBLIC_KEY });
});

// Example of how to send a push notification (e.g., when a task is due)
// This would typically be triggered by a background job or a specific event.
export const sendPushNotification = async (userId: string, payload: { title: string; body: string; url?: string }) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { webPushSubscription: true },
    });

    if (user?.webPushSubscription) {
      const subscription = JSON.parse(user.webPushSubscription);
      await webpush.sendNotification(subscription, JSON.stringify(payload));
      console.log(`Push notification sent to user ${userId}`);
    } else {
      console.log(`User ${userId} has no active web push subscription.`);
    }
  } catch (error) {
    console.error(`Error sending push notification to user ${userId}:`, error);
    // Handle cases where subscription might be expired or invalid
    if (error instanceof webpush.WebPushError && error.statusCode === 410) {
      // Subscription expired, remove from DB
      await prisma.user.update({
        where: { id: userId },
        data: { webPushSubscription: null },
      });
      console.log(`Removed expired subscription for user ${userId}`);
    }
  }
};

export default router;
