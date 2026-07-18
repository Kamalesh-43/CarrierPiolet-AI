import { Request, Response } from 'express';
import * as reportService from '../services/report.service';
import { createResponse } from '../utils/response.util';
import { AuthRequest } from '../middlewares/authenticate.middleware';

export const getWeeklyReports = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const reports = await reportService.getWeeklyReports(userId);
    return res.status(200).json(createResponse(true, 'Weekly reports fetched successfully', reports));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const generateReport = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const report = await reportService.generateWeeklyReport(userId);
    return res.status(201).json(createResponse(true, 'Weekly report generated successfully', report));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};
