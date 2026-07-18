import api from '../lib/axios';

export const resumeBuilderService = {
  getResume: async () => {
    const response = await api.get('/resume-builder');
    return response.data;
  },
  
  generateResume: async (templateId?: string) => {
    const response = await api.post('/resume-builder/generate', { templateId });
    return response.data;
  },
  
  updateResume: async (data: any) => {
    const response = await api.put('/resume-builder/update', data);
    return response.data;
  },
  
  getTemplates: async () => {
    const response = await api.get('/resume-builder/templates');
    return response.data;
  }
};
