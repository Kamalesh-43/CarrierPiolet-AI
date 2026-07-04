import { GoogleGenerativeAI } from '@google/generative-ai';
import { 
  generateQuestionPrompt, 
  generateEvaluationPrompt,
  generateOverallReportPrompt 
} from './interviewPrompt';

export interface GeneratedQuestion {
  question: string;
  category: string;
}

export interface AnswerEvaluation {
  score: number;
  feedback: string;
}

export interface InterviewReportData {
  overallScore: number;
  feedbackSummary: string;
  strengths: string[];
  weaknesses: string[];
  recommendedTopics: string[];
}

const getGeminiModel = () => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing');
  }
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
};

const parseJSON = <T>(text: string): T => {
  const cleanText = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleanText) as T;
};

export const generateNextQuestion = async (
  targetRole: string,
  interviewType: string,
  difficulty: string,
  resumeSkills: string[],
  githubSkills: string[],
  previousQuestions: string[]
): Promise<GeneratedQuestion> => {
  const model = getGeminiModel();
  const prompt = generateQuestionPrompt(
    targetRole, 
    interviewType, 
    difficulty, 
    resumeSkills, 
    githubSkills, 
    previousQuestions
  );

  try {
    const result = await model.generateContent(prompt);
    return parseJSON<GeneratedQuestion>(result.response.text());
  } catch (error) {
    console.error('Error generating interview question:', error);
    throw new Error('Failed to generate question with AI');
  }
};

export const evaluateAnswer = async (
  question: string,
  answer: string,
  targetRole: string,
  interviewType: string,
  difficulty: string
): Promise<AnswerEvaluation> => {
  const model = getGeminiModel();
  const prompt = generateEvaluationPrompt(question, answer, targetRole, interviewType, difficulty);

  try {
    const result = await model.generateContent(prompt);
    return parseJSON<AnswerEvaluation>(result.response.text());
  } catch (error) {
    console.error('Error evaluating answer:', error);
    throw new Error('Failed to evaluate answer with AI');
  }
};

export const generateFinalReport = async (
  targetRole: string,
  interviewType: string,
  questionsAndAnswers: { question: string, answer: string, score: number, feedback: string }[]
): Promise<InterviewReportData> => {
  const model = getGeminiModel();
  const prompt = generateOverallReportPrompt(targetRole, interviewType, questionsAndAnswers);

  try {
    const result = await model.generateContent(prompt);
    return parseJSON<InterviewReportData>(result.response.text());
  } catch (error) {
    console.error('Error generating final report:', error);
    throw new Error('Failed to generate final report with AI');
  }
};
