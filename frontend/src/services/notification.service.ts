import axiosInstance from '@/lib/axios';

export interface NotificationItem {
  id: string;
  userId: string;
  category: string;
  title: string;
  message: string;
  status: 'UNREAD' | 'READ';
  readTime?: string;
  createdAt: string;
}

export const notificationService = {
  getNotifications: async (category?: string) => {
    const response = await axiosInstance.get('/notifications', {
      params: category && category !== 'ALL' ? { category } : {}
    });
    return response.data;
  },

  getUnreadNotifications: async () => {
    const response = await axiosInstance.get('/notifications/unread');
    return response.data;
  },

  markAsRead: async (id: string) => {
    try {
      const response = await axiosInstance.patch(`/notifications/${id}/read`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        const response = await axiosInstance.patch(`/notifications/read/${id}`);
        return response.data;
      }
      throw error;
    }
  },

  markAllAsRead: async () => {
    const response = await axiosInstance.patch('/notifications/read-all');
    return response.data;
  },

  deleteNotification: async (id: string) => {
    const response = await axiosInstance.delete(`/notifications/${id}`);
    return response.data;
  },

  sendNotification: async (data: { userId: string; category: string; title: string; message: string }) => {
    try {
      const response = await axiosInstance.post('/notifications', data);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        const response = await axiosInstance.post('/notifications/send', data);
        return response.data;
      }
      throw error;
    }
  }
};
