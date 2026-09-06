import { Request, Response } from 'express';
import * as notificationService from '../services/notification.service';
import { createResponse } from '../utils/response.util';
import { AuthRequest } from '../middlewares/authenticate.middleware';

export const getNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { category } = req.query;
    const notifications = await notificationService.getAllNotifications(userId, category as string);
    return res.status(200).json(createResponse(true, 'Notifications fetched successfully', notifications));
  } catch (error: any) {
    console.error('getNotifications error:', error);
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const getUnreadNotifications = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const notifications = await notificationService.getUnreadNotifications(userId);
    return res.status(200).json(createResponse(true, 'Unread notifications fetched', notifications));
  } catch (error: any) {
    console.error('getUnreadNotifications error:', error);
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const markAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const notification = await notificationService.markAsRead(String(id), userId);
    return res.status(200).json(createResponse(true, 'Notification marked as read', notification));
  } catch (error: any) {
    console.error('markAsRead error:', error);
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const markAllAsRead = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    await notificationService.markAllAsRead(userId);
    return res.status(200).json(createResponse(true, 'All notifications marked as read'));
  } catch (error: any) {
    console.error('markAllAsRead error:', error);
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const deleteNotification = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    await notificationService.deleteNotification(String(id), userId);
    return res.status(200).json(createResponse(true, 'Notification deleted'));
  } catch (error: any) {
    console.error('deleteNotification error:', error);
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const sendNotification = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.body.userId || req.user?.id;
    const { category, title, message } = req.body;
    if (!userId || !category || !title || !message) {
      return res.status(400).json(createResponse(false, 'Missing required notification fields'));
    }
    const notification = await notificationService.createNotification(userId, category, title, message);
    return res.status(201).json(createResponse(true, 'Notification sent', notification));
  } catch (error: any) {
    console.error('sendNotification error:', error);
    return res.status(500).json(createResponse(false, error.message));
  }
};
