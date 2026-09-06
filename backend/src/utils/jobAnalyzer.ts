import { getGeminiModelWithFallback } from './aiModel';
import { generateJobAnalysisPrompt } from './jobPrompt';

export interface JobAnalysisResult {
  matchScore: number;
  matchPercentage?: number;
  matchingSkills: string[];
  missingSkills: string[];
  skillGapPercentage: number;
  recommendations: string[];
  interviewProbability: number;
  explanation?: string;
  interviewDifficulty?: string;
  prepTopics?: string[];
}

export const analyzeJobFit = async (
  jobTitle: string,
  company: string,
  jobDescription: string,
  requiredSkills: string[],
  resumeSkills: string[],
  githubSkills: string[],
  targetRole: string
): Promise<JobAnalysisResult> => {
  const model = getGeminiModelWithFallback();
  const prompt = generateJobAnalysisPrompt(
    jobTitle,
    company,
    jobDescription,
    requiredSkills,
    resumeSkills,
    githubSkills,
    targetRole
  );

  let retries = 3;
  while (retries > 0) {
    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();
      
      text = text.replace(/```json/gi, '').replace(/```/g, '').trim();
      
      const parsedData = JSON.parse(text) as JobAnalysisResult;
      return parsedData;
    } catch (error: any) {
      console.error(`Error generating AI Job Match Analysis (Retries left: ${retries - 1}):`, error.message);
      retries--;
      if (retries === 0) throw new Error('Failed to analyze job match with AI');
      await new Promise(res => setTimeout(res, 2000));
    }
  }
  throw new Error('Failed to analyze job match with AI');
};

export const analyzeJobMatch = analyzeJobFit;
