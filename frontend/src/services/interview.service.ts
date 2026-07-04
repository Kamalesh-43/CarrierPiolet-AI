import axiosInstance from '@/lib/axios';

export interface GeneratedQuestion {
  question: string;
  category: string;
}

export interface AnswerEvaluation {
  score: number;
  feedback: string;
}

export interface StartInterviewData {
  targetRole: string;
  interviewType: string;
  difficulty: string;
}

export interface AnswerQuestionData {
  sessionId: string;
  question: string;
  answer: string;
  category?: string;
}

export const interviewService = {
  startInterview: async (data: StartInterviewData) => {
    const response = await axiosInstance.post('/interview/start', data);
    return response.data;
  },

  answerQuestion: async (data: AnswerQuestionData) => {
    const response = await axiosInstance.post('/interview/answer', data);
    return response.data;
  },

  endInterview: async (sessionId: string) => {
    const response = await axiosInstance.post('/interview/end', { sessionId });
    return response.data;
  },

  getHistory: async () => {
    const response = await axiosInstance.get('/interview/history');
    return response.data;
  },

  getSessionDetails: async (id: string) => {
    const response = await axiosInstance.get(`/interview/session/${id}`);
    return response.data;
  }
};
