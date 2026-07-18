import { PrismaClient } from '@prisma/client';
import { generateResumeContent } from '../utils/resumeGenerator';

const prisma = new PrismaClient();

export const getResume = async (userId: string) => {
  const resume = await prisma.builderResume.findUnique({
    where: { userId },
    include: { template: true }
  });
  return resume;
};

export const generateResume = async (userId: string, templateId?: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const resumeAnalysis = await prisma.resumeAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });
  const githubAnalysis = await prisma.githubAnalysis.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } });

  if (!user) throw new Error('User not found');

  let resolvedTemplateId = undefined;
  if (templateId) {
    const template = await prisma.resumeTemplate.upsert({
      where: { name: templateId },
      update: {},
      create: { name: templateId }
    });
    resolvedTemplateId = template.id;
  }

  const content = await generateResumeContent(user, resumeAnalysis, githubAnalysis);

  const builderResume = await prisma.builderResume.upsert({
    where: { userId },
    create: {
      userId,
      content: content as any,
      templateId: resolvedTemplateId
    },
    update: {
      content: content as any,
      templateId: resolvedTemplateId
    }
  });

  return builderResume;
};

export const updateResume = async (userId: string, data: any) => {
  const { content, templateId } = data;
  
  let resolvedTemplateId = undefined;
  if (templateId) {
    const template = await prisma.resumeTemplate.upsert({
      where: { name: templateId },
      update: {},
      create: { name: templateId }
    });
    resolvedTemplateId = template.id;
  }

  const resume = await prisma.builderResume.update({
    where: { userId },
    data: {
      ...(content && { content }),
      ...(resolvedTemplateId && { templateId: resolvedTemplateId })
    }
  });
  
  return resume;
};

export const getTemplates = async () => {
  return await prisma.resumeTemplate.findMany();
};
