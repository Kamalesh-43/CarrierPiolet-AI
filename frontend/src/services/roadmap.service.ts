import { api } from '@/lib/axios';
import { Roadmap } from '../types/roadmap';

export const roadmapService = {
  generateRoadmap: async (data: {
    targetRole: string;
    dailyStudyTime: number;
    durationWeeks?: number;
    learningPreference?: string;
  }): Promise<Roadmap> => {
    const response = await api.post('/roadmap/generate', data, { timeout: 60000 });
    return response.data.roadmap;
  },

  getRoadmaps: async (): Promise<Roadmap[]> => {
    const response = await api.get('/roadmap');
    return response.data.roadmaps;
  },

  getRoadmapById: async (id: string): Promise<Roadmap> => {
    const response = await api.get(`/roadmap/${id}`);
    return response.data.roadmap;
  },

  updateProgress: async (
    id: string,
    progress: number,
    status?: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED'
  ): Promise<Roadmap> => {
    const response = await api.patch(`/roadmap/${id}/progress`, { progress, status });
    return response.data.roadmap;
  },

  deleteRoadmap: async (id: string): Promise<void> => {
    await api.delete(`/roadmap/${id}`);
  },
};
