import { PrismaClient } from '@prisma/client';
import { generatePortfolioContent } from '../utils/portfolioGenerator';

const prisma = new PrismaClient();

export const getPortfolio = async (userId: string) => {
  const portfolio = await prisma.portfolio.findUnique({
    where: { userId },
    include: { theme: true }
  });
  return portfolio;
};

export const generatePortfolio = async (userId: string, themeId?: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const resume = await prisma.resumeAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
  const github = await prisma.githubAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
  const projects = await prisma.projectRecommendation.findMany({ where: { userId }, take: 3 });

  if (!user) throw new Error('User not found');

  const content = await generatePortfolioContent(user, resume, github, projects);

  let resolvedThemeId = undefined;
  if (themeId) {
    const theme = await prisma.portfolioTheme.upsert({
      where: { name: themeId },
      update: {},
      create: { name: themeId }
    });
    resolvedThemeId = theme.id;
  }

  const portfolio = await prisma.portfolio.upsert({
    where: { userId },
    create: {
      userId,
      content: content as any,
      themeId: resolvedThemeId,
      isPublished: false
    },
    update: {
      content: content as any,
      themeId: resolvedThemeId
    }
  });

  return portfolio;
};

export const updatePortfolio = async (userId: string, data: any) => {
  const { content, themeId, isPublished, urlSlug } = data;
  
  let resolvedThemeId = undefined;
  if (themeId) {
    const theme = await prisma.portfolioTheme.upsert({
      where: { name: themeId },
      update: {},
      create: { name: themeId }
    });
    resolvedThemeId = theme.id;
  }

  const portfolio = await prisma.portfolio.update({
    where: { userId },
    data: {
      ...(content && { content }),
      ...(resolvedThemeId && { themeId: resolvedThemeId }),
      ...(isPublished !== undefined && { isPublished }),
      ...(urlSlug && { urlSlug })
    }
  });
  
  return portfolio;
};

export const getThemes = async () => {
  return await prisma.portfolioTheme.findMany();
};
