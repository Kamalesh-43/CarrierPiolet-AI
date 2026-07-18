import { Request, Response, NextFunction } from 'express';
import { chatService } from '../services/chat.service';
import { createResponse } from '../utils/response.util';

export const sendMessage = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const { message, sessionId } = req.body;
    const result = await chatService.sendMessage(userId, message, sessionId);
    res.status(200).json(createResponse(true, 'Message sent', result));
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const history = await chatService.getHistory(userId);
    res.status(200).json(createResponse(true, 'Chat history fetched', history));
  } catch (error) {
    next(error);
  }
};

export const getSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    const session = await chatService.getSession(userId, id);
    if (!session) {
      res.status(404).json(createResponse(false, 'Session not found'));
      return;
    }
    res.status(200).json(createResponse(true, 'Session fetched', session));
  } catch (error) {
    next(error);
  }
};

export const deleteHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    await chatService.deleteHistory(userId);
    res.status(200).json(createResponse(true, 'Chat history deleted'));
  } catch (error) {
    next(error);
  }
};
