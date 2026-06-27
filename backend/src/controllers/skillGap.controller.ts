import { Request, Response, NextFunction } from 'express';
import { SkillGapService } from '../services/skillGap.service';
import { createResponse } from '../utils/response.util';

const skillGapService = new SkillGapService();

export const analyzeSkillGap = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const { targetRole } = req.body;
    
    const result = await skillGapService.analyze(userId, targetRole);
    res.status(201).json(createResponse(true, 'Skill gap analysis completed successfully', result));
  } catch (error: any) {
    if (error.message.includes('No skills found')) {
      res.status(400).json({ success: false, message: error.message, errors: [] });
    } else {
      next(error);
    }
  }
};

export const getLatestReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const report = await skillGapService.getLatestReport(userId);
    if (!report) {
      res.status(404).json(createResponse(false, 'No skill gap report found'));
      return;
    }
    res.status(200).json(createResponse(true, 'Latest skill gap report retrieved', report));
  } catch (error) {
    next(error);
  }
};

export const getHistory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const history = await skillGapService.getHistory(userId);
    res.status(200).json(createResponse(true, 'Skill gap history retrieved', history));
  } catch (error) {
    next(error);
  }
};

export const deleteReport = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = (req as any).user.id;
    const id = req.params.id as string;
    await skillGapService.deleteReport(userId, id);
    res.status(200).json(createResponse(true, 'Report deleted successfully'));
  } catch (error: any) {
    if (error.message === 'NOT_FOUND') {
      res.status(404).json(createResponse(false, 'Report not found'));
    } else {
      next(error);
    }
  }
};
