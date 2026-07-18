import { Router } from 'express';
import { authenticate } from '../middlewares/authenticate.middleware';
import {
  getNotifications,
  getUnreadNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  sendNotification
} from '../controllers/notification.controller';

const router = Router();

// Internal or Admin endpoint to dispatch notifications (could use specific auth middleware here)
router.post('/send', sendNotification);

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread', getUnreadNotifications);
router.patch('/read-all', markAllAsRead);
router.patch('/read/:id', markAsRead);
router.delete('/:id', deleteNotification);

export default router;
