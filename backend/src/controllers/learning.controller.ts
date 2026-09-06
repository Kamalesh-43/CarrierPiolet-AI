import { Request, Response } from 'express';
import * as learningService from '../services/learning.service';
import { createResponse } from '../utils/response.util';
import { AuthRequest } from '../middlewares/authenticate.middleware';

export const getCourses = async (req: Request, res: Response) => {
  try {
    const { category, search } = req.query;
    
    let courses;
    if (search) {
      courses = await learningService.searchCourses(String(search));
    } else if (category && category !== 'All') {
      courses = await learningService.getCoursesByCategory(String(category));
    } else {
      courses = await learningService.getRecommendedCourses();
    }
    
    return res.status(200).json(createResponse(true, 'Courses retrieved successfully', courses));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const getUserCourses = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json(createResponse(false, 'Unauthorized'));
    }
    const progress = await learningService.getUserProgress(userId);
    return res.status(200).json(createResponse(true, 'User progress retrieved successfully', progress));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const updateCourseProgress = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json(createResponse(false, 'Unauthorized'));
    }
    const { courseId, status, progressPercent } = req.body;
    
    const updated = await learningService.updateProgress(userId, courseId, status, progressPercent);
    return res.status(200).json(createResponse(true, 'Progress updated', updated));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const toggleCourseBookmark = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json(createResponse(false, 'Unauthorized'));
    }
    const { courseId } = req.body;
    
    const toggled = await learningService.toggleBookmark(userId, courseId);
    return res.status(200).json(createResponse(true, 'Bookmark toggled', toggled));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};
