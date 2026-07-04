import axiosInstance from '@/lib/axios';

export interface JobReadinessData {
  id: string;
  userId: string;
  overallScore: number;
  resumeScore: number;
  githubScore: number;
  skillGapScore: number;
  roadmapScore: number;
  projectScore: number;
  interviewScore: number;
  certificationScore: number;
  readinessLevel: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  createdAt: string;
}

export const jobReadinessService = {
  calculateReadiness: async (targetRole?: string) => {
    const response = await axiosInstance.post('/job-readiness/calculate', { targetRole });
    return response.data;
  },

  getLatestReadiness: async () => {
    const response = await axiosInstance.get('/job-readiness');
    return response.data;
  },

  getReadinessHistory: async () => {
    const response = await axiosInstance.get('/job-readiness/history');
    return response.data;
  }
};
