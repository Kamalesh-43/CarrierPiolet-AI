import { Request, Response } from 'express';
import { createResponse } from '../utils/response.util';
import * as resumeBuilderService from '../services/resumeBuilder.service';
import { AuthRequest } from '../middlewares/authenticate.middleware';

export const getResume = async (req: AuthRequest, res: Response) => {
  try {
    const resume = await resumeBuilderService.getResume(req.user!.id);
    if (!resume) {
      return res.status(200).json(createResponse(true, 'Builder resume not found', null));
    }
    return res.status(200).json(createResponse(true, 'Builder resume fetched', resume));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const generateResume = async (req: AuthRequest, res: Response) => {
  try {
    const { templateId } = req.body;
    const resume = await resumeBuilderService.generateResume(req.user!.id, templateId);
    return res.status(201).json(createResponse(true, 'Builder resume generated successfully', resume));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const updateResume = async (req: AuthRequest, res: Response) => {
  try {
    const resume = await resumeBuilderService.updateResume(req.user!.id, req.body);
    return res.status(200).json(createResponse(true, 'Builder resume updated successfully', resume));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const getTemplates = async (req: Request, res: Response) => {
  try {
    const templates = await resumeBuilderService.getTemplates();
    return res.status(200).json(createResponse(true, 'Templates fetched', templates));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};
