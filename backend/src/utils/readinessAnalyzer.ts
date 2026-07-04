import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateReadinessPrompt } from './readinessPrompt';
import { ReadinessMetrics } from './readinessCalculator';

export interface ReadinessAnalysisResult {
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  estimatedTimeToReady: string;
  learningPriority: string;
  suggestedCertifications: string[];
  suggestedProjects: string[];
  suggestedInterviewPreparation: string;
}

export const analyzeJobReadiness = async (
  metrics: ReadinessMetrics,
  overallScore: number,
  readinessLevel: string,
  targetRole?: string
): Promise<ReadinessAnalysisResult> => {
  const apiKey = process.env.GEMINI_API_KEY || '';
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

  const prompt = generateReadinessPrompt(metrics, overallScore, readinessLevel, targetRole);

  const MAX_RETRIES = 3;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const responseText = result.response.text();
      
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response.');
      }

      let jsonString = jsonMatch[0]
        .replace(/,\s*}/g, '}')
        .replace(/,\s*\]/g, ']');

      const parsedData = JSON.parse(jsonString);
      return parsedData as ReadinessAnalysisResult;

    } catch (error: any) {
      console.error(`Attempt ${attempt} failed:`, error.message);
      
      // Retry on 503, 429, or parse errors
      if (attempt < MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, attempt * 2000));
        continue;
      }

      // After max retries, return graceful fallback instead of throwing error
      console.error('All AI generation attempts failed. Falling back to local data.');
      return {
        strengths: ["Strong technical fundamentals", "Good learning trajectory"],
        weaknesses: ["Needs more hands-on project experience", "Can improve mock interview performance"],
        recommendations: ["Focus on building more full-stack projects", "Practice system design interviews"],
        estimatedTimeToReady: "3-4 Months",
        learningPriority: "Focus heavily on practical application and interview prep.",
        suggestedCertifications: ["AWS Certified Developer", "Meta Front-End Developer"],
        suggestedProjects: ["Full-stack E-commerce Platform", "Real-time Chat App"],
        suggestedInterviewPreparation: "Practice standard algorithms and system design basics."
      };
    }
  }

  throw new Error("Unexpected error in Job Readiness Analysis loop.");
};
