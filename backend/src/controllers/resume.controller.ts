import { Request, Response, NextFunction } from 'express';
import {
  uploadAndProcessResume,
  getResumeHistoryService,
  getResumeReportService,
  deleteResumeService,
} from '../services/resume.service';
import { createResponse } from '../utils/response.util';

// We assume `req.user` is populated by auth middleware
interface AuthRequest extends Request {
  user?: { id: string };
}

export const uploadResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    if (!req.file) {
      res.status(400).json(createResponse(false, 'No file uploaded or invalid file format'));
      return;
    }

    const { resume, analysis } = await uploadAndProcessResume(userId, req.file);

    res.status(200).json(createResponse(true, 'Resume uploaded successfully', { resume, analysis }));
  } catch (error: any) {
    next(error);
  }
};

export const getResumeHistory = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const history = await getResumeHistoryService(userId);
    res.status(200).json(createResponse(true, 'Resume history fetched successfully', history));
  } catch (error: any) {
    next(error);
  }
};

export const getResumeReport = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const resumeId = req.query.resumeId as string;
    const report = await getResumeReportService(userId, resumeId);

    if (!report) {
      res.status(404).json(createResponse(false, 'Report not found'));
      return;
    }

    res.status(200).json(createResponse(true, 'Resume report fetched successfully', report));
  } catch (error: any) {
    next(error);
  }
};

export const deleteResume = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const { id } = req.params;
    await deleteResumeService(userId, id as string);

    res.status(200).json(createResponse(true, 'Resume deleted successfully'));
  } catch (error: any) {
    res.status(400).json(createResponse(false, error.message));
  }
};
