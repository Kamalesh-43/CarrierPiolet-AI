import { Request, Response } from 'express';
import { InterviewService } from '../services/interview.service';
import { createResponse } from '../utils/response.util';

interface AuthRequest extends Request {
  user?: any;
}

const interviewService = new InterviewService();

export const startInterview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    const { targetRole, interviewType, difficulty } = req.body;
    if (!targetRole || !interviewType || !difficulty) {
      res.status(400).json(createResponse(false, 'Missing required fields'));
      return;
    }

    const result = await interviewService.startInterview(userId, targetRole, interviewType, difficulty);
    res.status(200).json(createResponse(true, 'Interview started', result));
  } catch (error: any) {
    console.error('Start Interview Error:', error);
    res.status(500).json(createResponse(false, error.message));
  }
};

export const answerQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    const { sessionId, question, answer, category } = req.body;
    if (!sessionId || !question || !answer) {
      res.status(400).json(createResponse(false, 'Missing required fields'));
      return;
    }

    const result = await interviewService.answerQuestion(sessionId, userId, question, answer, category || 'General');
    res.status(200).json(createResponse(true, 'Answer evaluated', result));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const endInterview = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    const { sessionId } = req.body;
    if (!sessionId) {
      res.status(400).json(createResponse(false, 'Missing required fields'));
      return;
    }

    const result = await interviewService.endInterview(sessionId, userId);
    res.status(200).json(createResponse(true, 'Interview ended', result));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    const history = await interviewService.getHistory(userId);
    res.status(200).json(createResponse(true, 'History retrieved', history));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const getSessionDetails = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    const { id } = req.params;
    const session = await interviewService.getSessionDetails(id as string, userId);
    res.status(200).json(createResponse(true, 'Session retrieved', session));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};
