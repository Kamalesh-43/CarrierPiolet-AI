import prisma from '../config/database';
import { analyzeSkillGap } from '../utils/skillAnalyzer';

export class SkillGapService {
  async analyze(userId: string, targetRole: string) {
    // 1. Fetch user's Resume Analysis
    const resumeAnalysis = await prisma.resumeAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    const resumeSkills = resumeAnalysis?.skills || [];
    
    // 2. Fetch user's GitHub Analysis
    const githubAnalysis = await prisma.githubAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    let githubSkills: string[] = [];
    if (githubAnalysis?.languages) {
      try {
        const parsedLangs = typeof githubAnalysis.languages === 'string' 
          ? JSON.parse(githubAnalysis.languages) 
          : githubAnalysis.languages;
        
        if (typeof parsedLangs === 'object' && parsedLangs !== null) {
          githubSkills = Object.keys(parsedLangs);
        }
      } catch (e) {
        console.error('Failed to parse github languages for skill gap', e);
      }
    }

    if (resumeSkills.length === 0 && githubSkills.length === 0) {
      throw new Error('No skills found. Please upload a resume or connect GitHub first.');
    }

    // 3. Trigger AI Analysis
    const aiResult = await analyzeSkillGap(targetRole, resumeSkills, githubSkills);

    // 4. Save to Database
    const skillGapRecord = await prisma.skillGap.create({
      data: {
        userId,
        targetRole,
        resumeSkills,
        githubSkills,
        missingSkills: aiResult.missingSkills,
        recommendedSkills: aiResult.recommendedSkills,
        recommendedCertifications: aiResult.recommendedCertifications,
        recommendedProjects: aiResult.recommendedProjects,
        careerReadiness: aiResult.careerReadiness,
        estimatedDuration: aiResult.estimatedDuration,
      },
    });

    return skillGapRecord;
  }

  async getLatestReport(userId: string) {
    const report = await prisma.skillGap.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return report;
  }

  async getHistory(userId: string) {
    const history = await prisma.skillGap.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return history;
  }

  async deleteReport(userId: string, reportId: string) {
    const report = await prisma.skillGap.findUnique({ where: { id: reportId } });
    if (!report || report.userId !== userId) {
      throw new Error('NOT_FOUND');
    }
    await prisma.skillGap.delete({ where: { id: reportId } });
    return true;
  }
}
