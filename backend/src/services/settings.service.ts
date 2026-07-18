import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

export const getUserSettings = async (userId: string) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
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

export const updateProfile = async (userId: string, data: { name?: string; email?: string }) => {
  return await prisma.user.update({
    where: { id: userId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.email && { email: data.email }),
    },
    select: { id: true, name: true, email: true, role: true }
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
  return await prisma.userSettings.upsert({
    where: { userId },
    update: data,
    create: {
      userId,
      ...data
    }
  });
};

export const deleteAccount = async (userId: string) => {
  // Prisma Cascade will handle related records
  return await prisma.user.delete({
    where: { id: userId }
  });
};
