import { adminApi } from '../lib/adminAxios';

export const adminService = {
  login: async (credentials: any) => {
    const response = await adminApi.post('/admin/login', credentials);
    return response.data;
  },

  getDashboardStats: async () => {
    const response = await adminApi.get('/admin/dashboard');
    return response.data;
  },

  getUsers: async () => {
    const response = await adminApi.get('/admin/users');
    return response.data;
  },

  updateUserRole: async (id: string, role: string) => {
    const response = await adminApi.patch(`/admin/users/${id}`, { role });
    return response.data;
  },

  deleteUser: async (id: string) => {
    const response = await adminApi.delete(`/admin/users/${id}`);
    return response.data;
  },

  getResources: async () => {
    const response = await adminApi.get('/admin/resources');
    return response.data;
  },

  createResource: async (data: any) => {
    const response = await adminApi.post('/admin/resources', data);
    return response.data;
  },

  updateResource: async (id: string, data: any) => {
    const response = await adminApi.put(`/admin/resources/${id}`, data);
    return response.data;
  },

  deleteResource: async (id: string) => {
    const response = await adminApi.delete(`/admin/resources/${id}`);
    return response.data;
  },

  getPrompts: async () => {
    const response = await adminApi.get('/admin/prompts');
    return response.data;
  },

  updatePrompt: async (id: string, data: any) => {
    const response = await adminApi.put(`/admin/prompts/${id}`, data);
    return response.data;
  },

  createNotification: async (data: any) => {
    const response = await adminApi.post('/admin/notifications', data);
    return response.data;
  },

  getAnalytics: async () => {
    const response = await adminApi.get('/admin/analytics');
    return response.data;
  },

  getAuditLogs: async () => {
    const response = await adminApi.get('/admin/audit-logs');
    return response.data;
  }
};
