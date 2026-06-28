import { api } from '@/lib/axios';

export interface ProjectRecommendation {
  id: string;
  userId: string;
  targetRole: string;
  title: string;
  description: string;
  difficulty: string;
  requiredSkills: string[];
  technologies: string[];
  estimatedDuration: string;
  githubStructure: any;
  deploymentGuide: string;
  learningOutcome: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export const projectService = {
  async generateRecommendations(data: {
    targetRole: string;
    currentSkills: string[];
    missingSkills: string[];
    experienceLevel: string;
  }): Promise<ProjectRecommendation[]> {
    const response = await api.post('/projects/recommend', data, { timeout: 60000 });
    return response.data.data;
  },

  async getProjects(): Promise<ProjectRecommendation[]> {
    const response = await api.get('/projects');
    return response.data.data;
  },

  async getProjectById(id: string): Promise<ProjectRecommendation> {
    const response = await api.get(`/projects/${id}`);
    return response.data.data;
  },

  async deleteProject(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },

  async updateProjectStatus(id: string, status: string): Promise<ProjectRecommendation> {
    const response = await api.patch(`/projects/${id}/status`, { status });
    return response.data.data;
  },
};
