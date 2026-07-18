import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const generateWeeklyReport = async (userId: string) => {
  try {
    // In a real application, you would calculate these metrics from the last 7 days of activity
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 7);

    // Dummy data generation for the report
    const report = await prisma.weeklyReport.create({
      data: {
        userId,
        startDate,
        endDate,
        learningProgress: { modulesCompleted: 2, hoursSpent: 5 },
        resumeScoreChange: 5, // e.g. score improved by 5 points
        githubGrowth: { newRepos: 1, commits: 15 },
        skillImprovements: ['React', 'Node.js'],
        jobReadinessChange: 3,
        recommendedNextSteps: ['Complete Next.js module', 'Apply for 3 internships'],
      },
    });

    return report;
  } catch (error) {
    console.error('Error generating weekly report:', error);
    throw error;
  }
};

export const getWeeklyReports = async (userId: string) => {
  return await prisma.weeklyReport.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getWeeklyReportById = async (id: string, userId: string) => {
  return await prisma.weeklyReport.findUnique({
    where: { id, userId }, // Prisma requires unique constraint for 'where', but we can just findFirst or findUnique if id is unique.
  }); // Note: since id is globally unique, this works if we verify userId after. Let's use findFirst.
};
