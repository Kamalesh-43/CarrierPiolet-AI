import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getRecommendedCourses = async () => {
  return await prisma.learningCourse.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
  });
};

export const getCoursesByCategory = async (category: string) => {
  return await prisma.learningCourse.findMany({
    where: { category },
    orderBy: { createdAt: 'desc' },
  });
};

export const searchCourses = async (query: string) => {
  return await prisma.learningCourse.findMany({
    where: {
      OR: [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { category: { contains: query, mode: 'insensitive' } },
      ],
    },
  });
};

export const getUserProgress = async (userId: string) => {
  return await prisma.userCourse.findMany({
    where: { userId },
    include: { course: true },
    orderBy: { updatedAt: 'desc' },
  });
};

export const updateProgress = async (userId: string, courseId: string, status: string, progressPercent: number) => {
  return await prisma.userCourse.upsert({
    where: {
      userId_courseId: { userId, courseId },
    },
    update: {
      status,
      progressPercent,
    },
    create: {
      userId,
      courseId,
      status,
      progressPercent,
    },
  });
};

export const toggleBookmark = async (userId: string, courseId: string) => {
  const existing = await prisma.userCourse.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (existing) {
    return await prisma.userCourse.update({
      where: { userId_courseId: { userId, courseId } },
      data: { isBookmarked: !existing.isBookmarked },
    });
  } else {
    return await prisma.userCourse.create({
      data: {
        userId,
        courseId,
        isBookmarked: true,
      },
    });
  }
};
