import { Request, Response } from 'express';
import { 
  calculateJobReadiness, 
  getLatestJobReadiness, 
  getJobReadinessHistory 
} from '../services/jobReadiness.service';
import { createResponse } from '../utils/response.util';

export const calculateReadiness = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any)?.id;
    if (!userId) {
      return res.status(401).json(createResponse(false, 'Unauthorized'));
    }

    const { targetRole } = req.body;
    const result = await calculateJobReadiness(userId, targetRole);
    return res.status(201).json(createResponse(true, 'Job Readiness Score calculated successfully', result));
  } catch (error: any) {
    console.error('Calculate Readiness Error:', error);
    return res.status(500).json(createResponse(false, error.message || 'Failed to calculate job readiness'));
  }
};

export const getReadiness = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any)?.id;
    if (!userId) {
      return res.status(401).json(createResponse(false, 'Unauthorized'));
    }

    const readiness = await getLatestJobReadiness(userId);
    if (!readiness) {
      return res.status(404).json(createResponse(false, 'No job readiness data found'));
    }

    return res.status(200).json(createResponse(true, 'Latest job readiness retrieved', readiness));
  } catch (error: any) {
    console.error('Get Readiness Error:', error);
    return res.status(500).json(createResponse(false, 'Failed to fetch job readiness'));
  }
};

export const getReadinessHistory = async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any)?.id;
    if (!userId) {
      return res.status(401).json(createResponse(false, 'Unauthorized'));
    }

    const history = await getJobReadinessHistory(userId);
    return res.status(200).json(createResponse(true, 'Job readiness history retrieved', history));
  } catch (error: any) {
    console.error('Get Readiness History Error:', error);
    return res.status(500).json(createResponse(false, 'Failed to fetch job readiness history'));
  }
};
