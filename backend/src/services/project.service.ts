import prisma from '../config/database';
import { generateProjectRecommendations } from '../utils/projectGenerator';

export const generateProjects = async (
  userId: string,
  targetRole: string,
  currentSkills: string[],
  missingSkills: string[],
  experienceLevel: string
) => {
  // Call Gemini to get recommendations
  const aiResult = await generateProjectRecommendations(targetRole, currentSkills, missingSkills, experienceLevel);

  // Save each project to DB
  const savedProjects = [];
  for (const proj of aiResult.projects) {
    const saved = await prisma.projectRecommendation.create({
      data: {
        userId,
        targetRole,
        title: proj.title,
        description: proj.description,
        difficulty: proj.difficulty,
        requiredSkills: proj.requiredSkills,
        technologies: proj.technologies,
        estimatedDuration: proj.estimatedDuration,
        githubStructure: proj.githubStructure,
        deploymentGuide: proj.deploymentGuide,
        learningOutcome: proj.learningOutcome,
        status: 'NOT_STARTED',
      }
    });
    savedProjects.push(saved);
  }

  return savedProjects;
};

export const getProjects = async (userId: string) => {
  return await prisma.projectRecommendation.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' }
  });
};

export const getProjectById = async (userId: string, id: string) => {
  return await prisma.projectRecommendation.findFirst({
    where: { id, userId }
  });
};

export const deleteProject = async (userId: string, id: string) => {
  return await prisma.projectRecommendation.delete({
    where: { id, userId } // Note: prisma might not allow multiple fields in where unless it's a unique constraint, but we'll try findFirst then delete
  });
};

export const deleteProjectSafe = async (userId: string, id: string) => {
  const project = await prisma.projectRecommendation.findFirst({ where: { id, userId } });
  if (!project) throw new Error('Project not found');
  
  return await prisma.projectRecommendation.delete({
    where: { id }
  });
};

export const updateProjectStatus = async (userId: string, id: string, status: string) => {
  const project = await prisma.projectRecommendation.findFirst({ where: { id, userId } });
  if (!project) throw new Error('Project not found');

  return await prisma.projectRecommendation.update({
    where: { id },
    data: { status }
  });
};
