import { api } from '@/lib/axios';

export interface SkillGapResult {
  id: string;
  targetRole: string;
  resumeSkills: string[];
  githubSkills: string[];
  missingSkills: string[];
  recommendedSkills: string[];
  recommendedCertifications: string[];
  recommendedProjects: string[];
  careerReadiness: number;
  estimatedDuration: string;
  createdAt: string;
}

export const skillGapService = {
  analyze: async (targetRole: string): Promise<SkillGapResult> => {
    const response = await api.post('/skill-gap/analyze', { targetRole });
    return response.data.data;
  },

  getLatestReport: async (): Promise<SkillGapResult | null> => {
    try {
      const response = await api.get('/skill-gap/report');
      return response.data.data;
    } catch (err: unknown) {
      const error = err as { response?: { status?: number } };
      if (error.response?.status === 404) return null;
      throw error;
    }
  },
};
