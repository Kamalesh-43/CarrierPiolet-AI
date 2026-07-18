import webPush from 'web-push';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Provide fallback keys for local development if not provided in env.
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || 'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLcg52rFAQz0';
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || '8L-5P9_1K0oUuH_5J0L-7Rj6sF2F4b4yQ0p5u_1C4Dk';

webPush.setVapidDetails(
  'mailto:noreply@careerpilot.ai',
  VAPID_PUBLIC_KEY,
  VAPID_PRIVATE_KEY
);

export const sendPushNotification = async (subscription: webPush.PushSubscription, payload: any) => {
  try {
    await webPush.sendNotification(subscription, JSON.stringify(payload));
    return true;
  } catch (error) {
    console.error('Error sending push notification:', error);
    return false;
  }
};
