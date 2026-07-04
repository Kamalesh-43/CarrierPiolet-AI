import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateSkillGapPrompt } from './geminiPrompt';


export interface SkillGapAnalysisResult {
  missingSkills: string[];
  recommendedSkills: string[];
  recommendedCertifications: string[];
  recommendedProjects: string[];
  careerReadiness: number;
  estimatedDuration: string;
}

export const analyzeSkillGap = async (
  targetRole: string,
  resumeSkills: string[],
  githubSkills: string[]
): Promise<SkillGapAnalysisResult> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
  const prompt = generateSkillGapPrompt(targetRole, resumeSkills, githubSkills);

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Clean markdown if Gemini still returned it despite instructions
    text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
    
    const parsedData = JSON.parse(text) as SkillGapAnalysisResult;
    return parsedData;
  } catch (error) {
    console.error('Error generating AI Skill Gap Analysis:', error);
    throw new Error('Failed to analyze skill gap with AI');
  }
};
