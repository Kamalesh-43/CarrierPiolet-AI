import { Request, Response } from 'express';
import { createResponse } from '../utils/response.util';
import { recommendProjectsSchema } from '../validators/project.validation';
export interface AuthenticatedRequest extends Request {
  user?: any;
}
import * as projectService from '../services/project.service';

export const generateRecommendations = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const validatedData = recommendProjectsSchema.parse(req.body);
    const projects = await projectService.generateProjects(
      userId,
      validatedData.targetRole,
      validatedData.currentSkills,
      validatedData.missingSkills,
      validatedData.experienceLevel
    );

    res.status(201).json(createResponse(true, 'Projects generated successfully', projects));
  } catch (error: any) {
    console.error('Generate Projects Error:', error);
    res.status(400).json(createResponse(false, error.message || 'Failed to generate projects'));
  }
};

export const getProjects = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const projects = await projectService.getProjects(userId);
    res.status(200).json(createResponse(true, 'Projects fetched successfully', projects));
  } catch (error: any) {
    console.error('Get Projects Error:', error);
    res.status(500).json(createResponse(false, error.message || 'Failed to fetch projects'));
  }
};

export const getProjectById = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const id = req.params.id as string;

    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    const project = await projectService.getProjectById(userId, id);
    if (!project) {
      res.status(404).json(createResponse(false, 'Project not found'));
      return;
    }

    res.status(200).json(createResponse(true, 'Project fetched successfully', project));
  } catch (error: any) {
    console.error('Get Project Error:', error);
    res.status(500).json(createResponse(false, error.message || 'Failed to fetch project'));
  }
};

export const deleteProject = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const id = req.params.id as string;

    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }

    await projectService.deleteProjectSafe(userId, id);
    res.status(200).json(createResponse(true, 'Project deleted successfully'));
  } catch (error: any) {
    console.error('Delete Project Error:', error);
    res.status(500).json(createResponse(false, error.message || 'Failed to delete project'));
  }
};

export const updateProjectStatus = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.id;
    const id = req.params.id as string;
    const { status } = req.body;

    if (!userId) {
      res.status(401).json(createResponse(false, 'Unauthorized'));
      return;
    }
    
    if (!status) {
      res.status(400).json(createResponse(false, 'Status is required'));
      return;
    }

    const updated = await projectService.updateProjectStatus(userId, id, status);
    res.status(200).json(createResponse(true, 'Project status updated successfully', updated));
  } catch (error: any) {
    console.error('Update Project Status Error:', error);
    res.status(500).json(createResponse(false, error.message || 'Failed to update project status'));
  }
};
