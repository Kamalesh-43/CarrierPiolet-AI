import { PrismaClient } from '@prisma/client';
import { calculateReadinessScore, ReadinessMetrics } from '../utils/readinessCalculator';
import { analyzeJobReadiness } from '../utils/readinessAnalyzer';

const prisma = new PrismaClient();

export const calculateJobReadiness = async (userId: string, targetRole?: string) => {
  // Fetch existing metrics from DB
  const [
    resumeAnalyses,
    githubAnalyses,
    skillGaps,
    roadmaps,
    projects,
    interviews,
  ] = await Promise.all([
    prisma.resumeAnalysis.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 1 }),
    prisma.githubAnalysis.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 1 }),
    prisma.skillGap.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 1 }),
    prisma.roadmap.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: 1 }),
    prisma.projectRecommendation.findMany({ where: { userId, status: 'COMPLETED' } }), // Example to calculate project score based on completions
    prisma.interviewSession.findMany({ where: { userId, endedAt: { not: null } }, orderBy: { createdAt: 'desc' }, take: 1 }),
  ]);

  const latestResume = resumeAnalyses[0];
  const latestGithub = githubAnalyses[0];
  const latestSkillGap = skillGaps[0];
  const latestRoadmap = roadmaps[0];
  const latestInterview = interviews[0];

  // Derive Scores out of 100
  const resumeScore = latestResume ? latestResume.resumeScore : 0;
  const githubScore = latestGithub ? latestGithub.githubScore : 0;
  const skillGapScore = latestSkillGap ? latestSkillGap.careerReadiness : 0;
  
  // Roadmap Score based on progress (0-100)
  const roadmapScore = latestRoadmap ? latestRoadmap.progress : 0;
  
  // Project Score: 20 points per completed project, max 100
  const projectScore = Math.min(projects.length * 20, 100);

  // Interview Score
  const interviewScore = latestInterview?.overallScore ?? 0;

  // Certifications Score: 10 points per certification from resume, max 100
  const certificationsCount = latestResume?.certifications ? (latestResume.certifications as any[]).length : 0;
  const certificationScore = Math.min(certificationsCount * 10, 100);

  const metrics: ReadinessMetrics = {
    resumeScore,
    githubScore,
    skillGapScore,
    roadmapScore,
    projectScore,
    interviewScore,
    certificationScore,
  };

  const { overallScore, readinessLevel } = calculateReadinessScore(metrics);

  // Use AI to generate a detailed report
  const analysisReport = await analyzeJobReadiness(metrics, overallScore, readinessLevel, targetRole);

  // Save to Database
  const jobReadiness = await prisma.jobReadiness.create({
    data: {
      userId,
      overallScore,
      resumeScore,
      githubScore,
      skillGapScore,
      roadmapScore,
      projectScore,
      interviewScore,
      certificationScore,
      readinessLevel,
      strengths: analysisReport.strengths,
      weaknesses: analysisReport.weaknesses,
      recommendations: analysisReport.recommendations,
      // You can also add more fields if needed or store the whole report, 
      // but schema only has strengths, weaknesses, recommendations for now
    },
  });

  return {
    ...jobReadiness,
    aiAnalysis: analysisReport,
  };
};

export const getLatestJobReadiness = async (userId: string) => {
  return await prisma.jobReadiness.findFirst({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getJobReadinessHistory = async (userId: string) => {
  return await prisma.jobReadiness.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};
