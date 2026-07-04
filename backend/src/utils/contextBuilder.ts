import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const buildUserContext = async (userId: string): Promise<string> => {
  // Fetch all relevant user data
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      resumeAnalyses: { orderBy: { createdAt: 'desc' }, take: 1 },
      githubAnalyses: { orderBy: { createdAt: 'desc' }, take: 1 },
      skillGaps: { orderBy: { createdAt: 'desc' }, take: 1 },
      roadmaps: { orderBy: { createdAt: 'desc' }, take: 1 },
      jobReadiness: { orderBy: { createdAt: 'desc' }, take: 1 },
      projectRecommendations: { orderBy: { createdAt: 'desc' }, take: 3 },
      interviewReports: { orderBy: { createdAt: 'desc' }, take: 2 }
    }
  });

  if (!user) return 'No user data available.';

  let contextString = `### User Profile\nName: ${user.name}\nTarget Role: ${user.targetRole || 'Not specified'}\n\n`;

  // Resume Context
  if (user.resumeAnalyses.length > 0) {
    const resume = user.resumeAnalyses[0];
    contextString += `### Resume Analysis (Score: ${resume.resumeScore})\n`;
    contextString += `Technical Skills: ${resume.technicalSkills.join(', ')}\n`;
    contextString += `Soft Skills: ${resume.softSkills.join(', ')}\n\n`;
  }

  // GitHub Context
  if (user.githubAnalyses.length > 0) {
    const github = user.githubAnalyses[0];
    contextString += `### GitHub Analysis (Score: ${github.githubScore})\n`;
    contextString += `Public Repos: ${github.publicRepos}, Stars: ${github.stars}\n\n`;
  }

  // Skill Gap Context
  if (user.skillGaps.length > 0) {
    const gap = user.skillGaps[0];
    contextString += `### Skill Gap Analysis\n`;
    contextString += `Missing Skills: ${gap.missingSkills.join(', ')}\n`;
    contextString += `Recommended Skills: ${gap.recommendedSkills.join(', ')}\n\n`;
  }

  // Roadmap Context
  if (user.roadmaps.length > 0) {
    const roadmap = user.roadmaps[0];
    contextString += `### Learning Roadmap\n`;
    contextString += `Duration: ${roadmap.durationWeeks} weeks\n`;
    contextString += `Progress: ${roadmap.progress}%\n\n`;
  }

  // Readiness Context
  if (user.jobReadiness.length > 0) {
    const readiness = user.jobReadiness[0];
    contextString += `### Job Readiness (Overall: ${readiness.overallScore}%)\n`;
    contextString += `Readiness Level: ${readiness.readinessLevel}\n`;
    contextString += `Strengths: ${readiness.strengths.join(', ')}\n`;
    contextString += `Weaknesses: ${readiness.weaknesses.join(', ')}\n\n`;
  }

  return contextString;
};
