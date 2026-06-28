import { Request, Response, NextFunction } from 'express';
import {
  processGithubAnalysis,
  getGithubHistoryService,
  getGithubReportService,
  deleteGithubAnalysisService,
} from '../services/github.service';
import { createResponse } from '../utils/response.util';

interface AuthRequest extends Request {
  user?: { id: string };
}

export const analyzeGithub = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const { username } = req.body;
    
    const analysis = await processGithubAnalysis(userId, username);

    res.status(200).json(createResponse(true, 'GitHub analysis completed successfully', analysis));
  } catch (error: any) {
    res.status(400).json(createResponse(false, error.message));
  }
};

export const getGithubHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const history = await getGithubHistoryService(userId);
    res.status(200).json(createResponse(true, 'GitHub history fetched successfully', history));
  } catch (error: any) {
    next(error);
  }
};

export const getGithubReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const analysisId = req.query.id as string;
    const report = await getGithubReportService(userId, analysisId);

    if (!report) {
      res.status(404).json(createResponse(false, 'Report not found'));
      return;
    }

    res.status(200).json(createResponse(true, 'GitHub report fetched successfully', report));
  } catch (error: any) {
    next(error);
  }
};

export const deleteGithubAnalysis = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const id = req.params.id as string;
    await deleteGithubAnalysisService(userId, id);

    res.status(200).json(createResponse(true, 'GitHub analysis deleted successfully'));
  } catch (error: any) {
    res.status(400).json(createResponse(false, error.message));
  }
};
