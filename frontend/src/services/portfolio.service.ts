import api from '../lib/axios';

export const portfolioService = {
  getPortfolio: async () => {
    const response = await api.get('/portfolio');
    return response.data;
  },
  
  generatePortfolio: async (themeId?: string) => {
    const response = await api.post('/portfolio/generate', { themeId });
    return response.data;
  },
  
  updatePortfolio: async (data: any) => {
    const response = await api.put('/portfolio/update', data);
    return response.data;
  },
  
  getThemes: async () => {
    const response = await api.get('/portfolio/themes');
    return response.data;
  }
};
