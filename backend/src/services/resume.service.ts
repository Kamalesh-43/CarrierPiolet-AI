import { prisma } from '../server'; // Actually let's just import from '@prisma/client' and instantiate, or use the existing prisma instance if there is one. 
// Assuming there is a Prisma client exported from somewhere. Let's create our own instance if not sure, but usually it's in src/server.ts or src/app.ts.
// I will just use `new PrismaClient()` here for safety.
import { PrismaClient } from '@prisma/client';
import { parseResume } from '../utils/resumeParser';
import fs from 'fs';

const prisma = new PrismaClient();

export const uploadAndProcessResume = async (
  userId: string,
  file: Express.Multer.File
) => {
  // Save initial resume record
  const resume = await prisma.resume.create({
    data: {
      userId,
      fileName: file.originalname,
      filePath: file.path,
      fileType: file.mimetype,
    },
  });

  // Parse resume content
  let parsedData;
  try {
    parsedData = await parseResume(file.path, file.mimetype);
  } catch (error) {
    // If parsing fails, we might want to delete the file or mark it as failed
    throw new Error('Failed to parse resume');
  }

  // Save analysis record
  const analysis = await prisma.resumeAnalysis.create({
    data: {
      resumeId: resume.id,
      userId,
      name: parsedData.name,
      email: parsedData.email,
      phone: parsedData.phone,
      skills: parsedData.skills,
      education: parsedData.education,
      projects: parsedData.projects,
      certifications: parsedData.certifications,
      experience: parsedData.experience,
      technicalSkills: parsedData.technicalSkills,
      softSkills: parsedData.softSkills,
      languages: parsedData.languages,
      resumeScore: parsedData.resumeScore,
    },
  });

  return { resume, analysis };
};

export const getResumeHistoryService = async (userId: string) => {
  return await prisma.resume.findMany({
    where: { userId },
    include: { analysis: true },
    orderBy: { uploadedAt: 'desc' },
  });
};

export const getResumeReportService = async (userId: string, resumeId?: string) => {
  if (resumeId) {
    return await prisma.resumeAnalysis.findUnique({
      where: { resumeId },
    });
  } else {
    // Get latest
    return await prisma.resumeAnalysis.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
};

export const deleteResumeService = async (userId: string, resumeId: string) => {
  const resume = await prisma.resume.findUnique({
    where: { id: resumeId },
  });

  if (!resume || resume.userId !== userId) {
    throw new Error('Resume not found or unauthorized');
  }

  // Delete physical file
  if (fs.existsSync(resume.filePath)) {
    fs.unlinkSync(resume.filePath);
  }

  // Delete from DB (cascade deletes analysis)
  await prisma.resume.delete({
    where: { id: resumeId },
  });

  return true;
};
