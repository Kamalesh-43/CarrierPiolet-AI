import { Request, Response } from 'express';
import { JobService } from '../services/job.service';
import { createResponse } from '../utils/response.util';

interface AuthRequest extends Request {
  user?: any;
}

const jobService = new JobService();

export const searchJobs = async (req: Request, res: Response) => {
  try {
    const { role, location, workMode } = req.body;
    const results = await jobService.searchJobs({ role, location, workMode });
    res.status(200).json(createResponse(true, 'Jobs found', results));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const getRecommendations = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    const recommendations = await jobService.getRecommendations(userId);
    res.status(200).json(createResponse(true, 'Job recommendations generated', recommendations));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const getSavedJobs = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    const savedJobs = await jobService.getSavedJobs(userId);
    res.status(200).json(createResponse(true, 'Saved jobs retrieved', savedJobs));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const saveJob = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { jobRecommendationId } = req.body;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    if (!jobRecommendationId) { res.status(400).json(createResponse(false, 'Job Recommendation ID is required')); return; }
    
    const savedJob = await jobService.saveJob(userId, jobRecommendationId);
    res.status(201).json(createResponse(true, 'Job saved successfully', savedJob));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const removeSavedJob = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    const { id } = req.params;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    await jobService.removeSavedJob(userId, id as string);
    res.status(200).json(createResponse(true, 'Saved job removed successfully'));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};

export const getHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId || req.user?.id;
    if (!userId) { res.status(401).json(createResponse(false, 'Unauthorized')); return; }
    
    const history = await jobService.getHistory(userId);
    res.status(200).json(createResponse(true, 'Recommendation history retrieved', history));
  } catch (error: any) {
    res.status(500).json(createResponse(false, error.message));
  }
};
