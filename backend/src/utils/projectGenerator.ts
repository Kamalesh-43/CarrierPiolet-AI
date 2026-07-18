import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateProjectRecommendationsPrompt } from './projectPrompt';

export interface ProjectRecommendationAI {
  difficulty: string;
  title: string;
  description: string;
  requiredSkills: string[];
  technologies: string[];
  estimatedDuration: string;
  githubStructure: any;
  deploymentGuide: string;
  learningOutcome: string;
}

export interface ProjectRecommendationsResult {
  projects: ProjectRecommendationAI[];
}

export const generateProjectRecommendations = async (
  targetRole: string,
  currentSkills: string[],
  missingSkills: string[],
  experienceLevel: string
): Promise<ProjectRecommendationsResult> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const prompt = generateProjectRecommendationsPrompt(targetRole, currentSkills, missingSkills, experienceLevel);

  let retries = 3;
  while (retries > 0) {
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        text = jsonMatch[0];
      }
      
      const parsedData = JSON.parse(text) as ProjectRecommendationsResult;
      return parsedData;
    } catch (error: any) {
      console.error(`Error generating AI Project Recommendations (Retries left: ${retries - 1}):`, error.message);
      retries--;
      if (retries === 0) throw new Error('Failed to generate project recommendations with AI');
      await new Promise(res => setTimeout(res, 2000));
    }
  }
  throw new Error('Failed to generate project recommendations with AI');
};
