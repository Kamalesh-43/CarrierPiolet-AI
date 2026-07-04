import axiosInstance from '@/lib/axios';

export interface JobRecommendation {
  id: string;
  userId: string;
  company: string;
  title: string;
  location: string;
  workMode: string;
  salary: string;
  matchPercentage: number;
  requiredSkills: string[];
  missingSkills: string[];
  applicationUrl: string;
  source: string;
  createdAt: string;
  updatedAt: string;
  explanation?: string;
  interviewDifficulty?: string;
  prepTopics?: string[];
}

export interface SavedJob {
  id: string;
  userId: string;
  jobRecommendationId: string;
  job: JobRecommendation;
  savedAt: string;
}

export const jobService = {
  searchJobs: async (query: { role?: string, location?: string, workMode?: string }) => {
    const response = await axiosInstance.post('/jobs/search', query);
    return response.data;
  },

  getRecommendations: async () => {
    const response = await axiosInstance.get('/jobs/recommendations');
    return response.data;
  },

  getSavedJobs: async () => {
    const response = await axiosInstance.get('/jobs/saved');
    return response.data;
  },

  saveJob: async (jobRecommendationId: string) => {
    const response = await axiosInstance.post('/jobs/save', { jobRecommendationId });
    return response.data;
  },

  removeSavedJob: async (id: string) => {
    const response = await axiosInstance.delete(`/jobs/saved/${id}`);
    return response.data;
  },

  getHistory: async () => {
    const response = await axiosInstance.get('/jobs/history');
    return response.data;
  }
};
