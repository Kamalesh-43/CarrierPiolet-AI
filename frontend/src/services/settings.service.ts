import axiosInstance from '@/lib/axios';

export const settingsService = {
  getSettings: async () => {
    const response = await axiosInstance.get('/settings');
    return response.data;
  },

  updateProfile: async (data: { name?: string; email?: string; profileImage?: string; targetRole?: string }) => {
    const response = await axiosInstance.put('/settings/profile', data);
    return response.data;
  },

  changePassword: async (data: any) => {
    const response = await axiosInstance.put('/settings/password', data);
    return response.data;
  },

  updatePreferences: async (data: any) => {
    const response = await axiosInstance.put('/settings/preferences', data);
    return response.data;
  },

  exportUserData: async () => {
    const response = await axiosInstance.get('/settings/export');
    return response.data;
  },

  deleteAccount: async () => {
    const response = await axiosInstance.delete('/settings/account');
    return response.data;
  }
};
