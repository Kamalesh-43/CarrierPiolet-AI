import { PrismaClient } from '@prisma/client';
import { analyzeGithubProfile } from '../utils/githubAnalyzer';

const prisma = new PrismaClient();

export const processGithubAnalysis = async (userId: string, username: string) => {
  // Run analysis
  const analysisData = await analyzeGithubProfile(username);

  // Save to DB (upsert based on user and username is possible, but we'll just create a new record for history)
  // Actually the schema has no unique constraint on (userId, githubUsername), so we can just create.
  const analysis = await prisma.githubAnalysis.create({
    data: {
      userId,
      githubUsername: analysisData.githubUsername,
      profileUrl: analysisData.profileUrl,
      avatar: analysisData.avatar,
      followers: analysisData.followers,
      following: analysisData.following,
      publicRepos: analysisData.publicRepos,
      languages: analysisData.languages as any,
      stars: analysisData.stars,
      forks: analysisData.forks,
      githubScore: analysisData.githubScore,
      feedback: analysisData.feedback as any,
    },
  });

  return analysis;
};

export const getGithubHistoryService = async (userId: string) => {
  return await prisma.githubAnalysis.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getGithubReportService = async (userId: string, analysisId?: string) => {
  if (analysisId) {
    return await prisma.githubAnalysis.findUnique({
      where: { id: analysisId },
    });
  } else {
    // Return latest
    return await prisma.githubAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
};

export const deleteGithubAnalysisService = async (userId: string, analysisId: string) => {
  const analysis = await prisma.githubAnalysis.findUnique({
    where: { id: analysisId },
  });

  if (!analysis || analysis.userId !== userId) {
    throw new Error('Analysis not found or unauthorized');
  }

  await prisma.githubAnalysis.delete({
    where: { id: analysisId },
  });

  return true;
};
