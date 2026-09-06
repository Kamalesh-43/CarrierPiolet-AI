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

router.use(authenticate);

router.get('/', getNotifications);
router.get('/unread', getUnreadNotifications);

router.post('/', sendNotification);
router.post('/send', sendNotification);

router.patch('/read-all', markAllAsRead);
router.patch('/:id/read', markAsRead);
router.patch('/read/:id', markAsRead);

router.delete('/:id', deleteNotification);

export default router;
