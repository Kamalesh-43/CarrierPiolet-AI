import { Request, Response } from 'express';
import { RoadmapService } from '../services/roadmap.service';

const roadmapService = new RoadmapService();

export class RoadmapController {
  async generateRoadmap(req: Request, res: Response) {
    try {
      // @ts-ignore - added by auth middleware
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      const { targetRole, dailyStudyTime, durationWeeks, learningPreference } = req.body;

      const roadmap = await roadmapService.generateRoadmap(
        userId,
        targetRole,
        dailyStudyTime,
        durationWeeks,
        learningPreference
      );

      return res.status(201).json({ message: 'Roadmap generated successfully', roadmap });
    } catch (error: any) {
      console.error('Roadmap generation error:', error);
      return res.status(500).json({ error: error.message || 'Internal server error' });
    }
  }

  async getRoadmaps(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const roadmaps = await roadmapService.getRoadmaps(userId);
      return res.status(200).json({ roadmaps });
    } catch (error: any) {
      return res.status(500).json({ error: 'Failed to fetch roadmaps' });
    }
  }

  async getRoadmapById(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const id = req.params.id as string;
      const roadmap = await roadmapService.getRoadmapById(userId, id);
      return res.status(200).json({ roadmap });
    } catch (error: any) {
      if (error.message === 'NOT_FOUND') {
        return res.status(404).json({ error: 'Roadmap not found' });
      }
      return res.status(500).json({ error: 'Failed to fetch roadmap' });
    }
  }

  async updateProgress(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const id = req.params.id as string;
      const { progress, status } = req.body;

      const roadmap = await roadmapService.updateProgress(userId, id, progress, status);
      return res.status(200).json({ message: 'Progress updated', roadmap });
    } catch (error: any) {
      if (error.message === 'NOT_FOUND') {
        return res.status(404).json({ error: 'Roadmap not found' });
      }
      return res.status(500).json({ error: 'Failed to update progress' });
    }
  }

  async deleteRoadmap(req: Request, res: Response) {
    try {
      // @ts-ignore
      const userId = req.user?.id;
      const id = req.params.id as string;
      await roadmapService.deleteRoadmap(userId, id);
      return res.status(200).json({ message: 'Roadmap deleted successfully' });
    } catch (error: any) {
      if (error.message === 'NOT_FOUND') {
        return res.status(404).json({ error: 'Roadmap not found' });
      }
      return res.status(500).json({ error: 'Failed to delete roadmap' });
    }
  }
}
