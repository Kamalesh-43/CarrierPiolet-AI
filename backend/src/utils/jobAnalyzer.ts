import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateJobAnalysisPrompt } from './jobPrompt';

export interface JobAnalysisResult {
  matchPercentage: number;
  missingSkills: string[];
  explanation: string;
  interviewDifficulty: string;
  prepTopics: string[];
}

export const analyzeJobMatch = async (
  jobTitle: string,
  company: string,
  jobDescription: string,
  requiredSkills: string[],
  resumeSkills: string[],
  githubSkills: string[],
  targetRole: string
): Promise<JobAnalysisResult> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
  const prompt = generateJobAnalysisPrompt(
    jobTitle,
    company,
    jobDescription,
    requiredSkills,
    resumeSkills,
    githubSkills,
    targetRole
  );

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean markdown if Gemini still returned it despite instructions
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    const parsedData = JSON.parse(text) as JobAnalysisResult;
    return parsedData;
  } catch (error) {
    console.error('Error generating AI Job Match Analysis:', error);
    throw new Error('Failed to analyze job match with AI');
  }
};
