import axiosInstance from '@/lib/axios';

export interface ChatMessage {
  id: string;
  sessionId: string;
  sender: 'USER' | 'AI';
  message: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export const chatService = {
  getHistory: async () => {
    const response = await axiosInstance.get('/chat/history');
    return response.data;
  },

  getSession: async (sessionId: string) => {
    const response = await axiosInstance.get(`/chat/session/${sessionId}`);
    return response.data;
  },

  sendMessage: async (message: string, sessionId?: string) => {
    const response = await axiosInstance.post('/chat/send', { message, sessionId });
    return response.data;
  },

  deleteHistory: async () => {
    const response = await axiosInstance.delete('/chat/history');
    return response.data;
  }
};
