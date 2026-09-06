import { GoogleGenerativeAI } from '@google/generative-ai';
import { getGeminiModelWithFallback } from '../utils/aiModel';
import prisma from '../config/database';
import { generateRoadmapPrompt } from '../utils/roadmapPrompt';
import { enrichResources } from '../utils/resourceRecommendation';


export class RoadmapService {
  async generateRoadmap(
    userId: string,
    targetRole: string,
    dailyStudyTime: number,
    durationWeeks?: number,
    learningPreference?: string
  ) {
    const apiKey = process.env.GEMINI_API_KEY || '';
    let isMockMode = false;
    let genAI;
    if (!apiKey || apiKey === 'INSERT_YOUR_GEMINI_API_KEY_HERE' || !apiKey.startsWith('AIza')) {
      console.warn('WARNING: Missing or invalid GEMINI_API_KEY. Using MOCK data for roadmap generation.');
      isMockMode = true;
    } else {
      genAI = new GoogleGenerativeAI(apiKey);
    }

    // 1. Fetch user context
    const skillGap = await prisma.skillGap.findFirst({
      where: { userId, targetRole },
      orderBy: { createdAt: 'desc' },
    });

    const resumeAnalysis = await prisma.resumeAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    let currentSkills: string[] = [];
    let missingSkills: string[] = [];

    if (skillGap) {
      currentSkills = [...new Set([...skillGap.resumeSkills, ...skillGap.githubSkills])];
      missingSkills = skillGap.missingSkills;
    } else if (resumeAnalysis) {
      currentSkills = resumeAnalysis.skills || [];
    }

    // Delete existing roadmaps for this target role for simplicity (or just keep them? Requirement says: generate roadmap for each user. We'll delete IN_PROGRESS ones to prevent clutter).
    await prisma.roadmap.deleteMany({
      where: { userId, status: 'IN_PROGRESS' }
    });

    try {
      let parsedData;
      if (isMockMode) {
        parsedData = {
          durationWeeks: 12,
          weeklyPlan: [
            {
              week: 1,
              focus: "Fundamentals",
              goals: ["Understand the basics"],
              topics: ["HTML", "CSS", "JS"],
              tasks: ["Build a page"]
            }
          ],
          dailyTasks: [
            {
              day: 1,
              task: "Read about HTML",
              estimatedMinutes: 30,
              resources: ["https://developer.mozilla.org"]
            }
          ],
          recommendedResources: [
            { title: "MDN", url: "https://developer.mozilla.org", type: "Article" }
          ],
          recommendedProjects: [
            { name: "Portfolio", description: "A simple site", skillsToApply: ["HTML", "CSS"], difficulty: "Beginner" }
          ]
        };
      } else {
        // 2. Call Gemini
        const model = getGeminiModelWithFallback();
        const prompt = generateRoadmapPrompt(
          targetRole,
          currentSkills,
          missingSkills,
          dailyStudyTime,
          learningPreference
        );

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Clean up markdown block format
        const cleanedText = text.replace(/```json\n?|\n?```/g, '').trim();

        // Ensure we extract only JSON if the model returns conversation text
        const match = cleanedText.match(/\{[\s\S]*\}/);
        if (!match) {
          throw new Error('Failed to parse roadmap data');
        }
        
        parsedData = JSON.parse(match[0]);
      }
      
      const enrichedResources = enrichResources(parsedData.recommendedResources || []);

      // 3. Save to DB
      const roadmap = await prisma.roadmap.create({
        data: {
          userId,
          targetRole,
          durationWeeks: parsedData.durationWeeks || durationWeeks || 12,
          weeklyPlan: parsedData.weeklyPlan || [],
          dailyTasks: parsedData.dailyTasks || [],
          recommendedResources: enrichedResources as any,
          recommendedProjects: parsedData.recommendedProjects || [],
          progress: 0,
          status: 'IN_PROGRESS'
        }
      });

      return roadmap;
    } catch (error: any) {
      console.error('Error generating Roadmap:', error);
      throw new Error(`Failed to generate roadmap from AI: ${error.message || error}`);
    }
  }

  async getRoadmaps(userId: string) {
    return prisma.roadmap.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getRoadmapById(userId: string, id: string) {
    const roadmap = await prisma.roadmap.findUnique({ where: { id } });
    if (!roadmap || roadmap.userId !== userId) {
      throw new Error('NOT_FOUND');
    }
    return roadmap;
  }

  async updateProgress(userId: string, id: string, progress: number, status?: string) {
    const roadmap = await prisma.roadmap.findUnique({ where: { id } });
    if (!roadmap || roadmap.userId !== userId) {
      throw new Error('NOT_FOUND');
    }
    
    const updateData: any = { progress };
    if (status) updateData.status = status;
    else if (progress === 100) updateData.status = 'COMPLETED';

    return prisma.roadmap.update({
      where: { id },
      data: updateData
    });
  }

  async deleteRoadmap(userId: string, id: string) {
    const roadmap = await prisma.roadmap.findUnique({ where: { id } });
    if (!roadmap || roadmap.userId !== userId) {
      throw new Error('NOT_FOUND');
    }
    await prisma.roadmap.delete({ where: { id } });
    return true;
  }
}
