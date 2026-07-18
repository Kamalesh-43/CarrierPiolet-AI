import { PrismaClient } from '@prisma/client';
import { sendEmail } from './email.service';

const prisma = new PrismaClient();

export const createNotification = async (userId: string, category: string, title: string, message: string) => {
  try {
    const notification = await prisma.notification.create({
      data: {
        userId,
        category,
        title,
        message,
      },
    });

    // Check preferences and potentially send email or push
    const prefs = await prisma.notificationPreference.findUnique({
      where: { userId },
    });

    if (prefs?.emailNotifications) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user?.email) {
        // We log the intent; in a full app we'd dispatch async jobs here
        console.log(`Sending email notification to ${user.email} for category: ${category}`);
        // Optionally send a real email:
        // sendEmail(user.email, title, \`<p>\${message}</p>\`);
      }
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};

export const getUnreadNotifications = async (userId: string) => {
  return await prisma.notification.findMany({
    where: { userId, status: 'UNREAD' },
    orderBy: { createdAt: 'desc' },
  });
};

export const getAllNotifications = async (userId: string, category?: string) => {
  return await prisma.notification.findMany({
    where: {
      userId,
      ...(category ? { category } : {}),
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const markAsRead = async (id: string, userId: string) => {
  return await prisma.notification.update({
    where: { id, userId },
    data: { status: 'READ', readTime: new Date() },
  });
};

export const markAllAsRead = async (userId: string) => {
  return await prisma.notification.updateMany({
    where: { userId, status: 'UNREAD' },
    data: { status: 'READ', readTime: new Date() },
  });
};

export const deleteNotification = async (id: string, userId: string) => {
  return await prisma.notification.delete({
    where: { id, userId },
  });
};
