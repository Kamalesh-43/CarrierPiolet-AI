import axiosInstance from '@/lib/axios';

export interface LearningCourse {
  id: string;
  title: string;
  description: string;
  provider: string;
  url: string;
  category: string;
  difficulty: string;
  imageUrl?: string;
  durationHours?: number;
  createdAt: string;
}

export interface UserCourse {
  id: string;
  userId: string;
  courseId: string;
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
  progressPercent: number;
  isBookmarked: boolean;
  course: LearningCourse;
}

export const learningService = {
  getCourses: async (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    
    const response = await axiosInstance.get(`/learning/courses?${params.toString()}`);
    return response.data;
  },

  getUserProgress: async () => {
    const response = await axiosInstance.get('/learning/progress');
    return response.data;
  },

  updateProgress: async (courseId: string, status: string, progressPercent: number) => {
    const response = await axiosInstance.post('/learning/progress', { courseId, status, progressPercent });
    return response.data;
  },

  toggleBookmark: async (courseId: string) => {
    const response = await axiosInstance.post('/learning/bookmark', { courseId });
    return response.data;
  }
};
