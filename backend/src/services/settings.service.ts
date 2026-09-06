import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const ALLOWED_USER_SETTINGS_KEYS = new Set([
  'language',
  'timezone',
  'theme',
  'bio',
  'phone',
  'location',
  'careerRole',
  'experienceLevel',
  'workMode',
  'salaryRange',
  'preferredLocations',
  'targetCompanies',
  'dailyStudyGoal',
  'preferredFormat',
  'difficultyPreference',
  'techStackInterests',
  'studyReminderTime',
  'fontSize',
  'compactMode',
  'accentColor',
  'profileVisibility',
  'portfolioVisibility',
  'showActivity',
  'showGithubStats',
  'emailNotifications',
  'pushNotifications',
  'jobAlerts',
  'internshipAlerts',
  'mentorMessages',
  'weeklyReports',
  'marketingEmails'
]);

export const getUserSettings = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      profileImage: true,
      targetRole: true,
      userSettings: true,
    }
  });

  if (!user) throw new Error('User not found');

  // Return default settings if not created yet
  if (!user.userSettings) {
    const defaultSettings = await prisma.userSettings.create({
      data: { userId }
    });
    return { ...user, userSettings: defaultSettings };
  }

  return user;
};

export const updateProfile = async (userId: string, data: { name?: string; email?: string; profileImage?: string; targetRole?: string }) => {
  return await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.email && { email: data.email }),
      ...(data.profileImage !== undefined && { profileImage: data.profileImage }),
      ...(data.targetRole !== undefined && { targetRole: data.targetRole }),
    },
    select: { id: true, name: true, email: true, role: true, profileImage: true, targetRole: true }
  });
};

export const changePassword = async (userId: string, oldPass: string, newPass: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');

  const isMatch = await bcrypt.compare(oldPass, user.password || '');
  if (!isMatch) throw new Error('Incorrect old password');

  const hashed = await bcrypt.hash(newPass, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashed }
  });

  return true;
};

export const updateSettings = async (userId: string, data: any) => {
  // Filter out any key not present in the Prisma UserSettings model schema to prevent Prisma errors
  const filteredData: Record<string, any> = {};
  for (const key of Object.keys(data)) {
    if (ALLOWED_USER_SETTINGS_KEYS.has(key) && data[key] !== undefined) {
      filteredData[key] = data[key];
    }
  }

  return await prisma.userSettings.upsert({
    where: { userId },
    update: filteredData,
    create: {
      userId,
      ...filteredData
    }
  });
};

export const exportUserData = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userSettings: true,
      resumes: true,
      roadmaps: true,
      jobReadiness: true,
      goals: true,
      certifications: true,
      activities: true,
      notifications: true,
    }
  });

  if (!user) throw new Error('User not found');

  // Omit password hash for security
  const { password, resetPasswordToken, ...safeUserData } = user;

  return {
    exportDate: new Date().toISOString(),
    user: safeUserData
  };
};

export const deleteAccount = async (userId: string) => {
  return await prisma.user.delete({
    where: { id: userId }
  });
};
