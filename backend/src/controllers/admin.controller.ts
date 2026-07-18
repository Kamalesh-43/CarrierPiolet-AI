import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { generateToken } from '../utils/jwt.util';
import { createResponse } from '../utils/response.util';
import { AdminRequest } from '../middlewares/adminAuth.middleware';

const prisma = new PrismaClient();

// Helper for audit logging
const logAudit = async (adminId: string, action: string, target?: string, details?: any) => {
  try {
    await prisma.auditLog.create({
      data: { adminId, action, target, details }
    });
  } catch (err) {
    console.error('Audit log failed', err);
  }
};

export const adminLogin = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { email } });
    
    if (!admin) {
      return res.status(401).json(createResponse(false, 'Invalid credentials'));
    }
    
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json(createResponse(false, 'Invalid credentials'));
    }

    await prisma.admin.update({
      where: { id: admin.id },
      data: { lastLogin: new Date() }
    });

    const token = generateToken(admin.id, admin.role);
    
    // Create initial admin if none exist (useful for first setup)
    return res.status(200).json(createResponse(true, 'Login successful', { token, admin: { id: admin.id, name: admin.name, email: admin.email, role: admin.role } }));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const getDashboardStats = async (req: AdminRequest, res: Response) => {
  try {
    const [
      totalUsers,
      totalResumes,
      totalGithub,
      totalRoadmaps,
      totalInterviews
    ] = await Promise.all([
      prisma.user.count(),
      prisma.resumeAnalysis.count(),
      prisma.githubAnalysis.count(),
      prisma.roadmap.count(),
      prisma.interviewSession.count()
    ]);

    return res.status(200).json(createResponse(true, 'Dashboard stats fetched', {
      totalUsers,
      totalResumes,
      totalGithub,
      totalRoadmaps,
      totalInterviews
    }));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

// Users Management
export const getUsers = async (req: AdminRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true, isVerified: true },
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json(createResponse(true, 'Users fetched', users));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const updateUserRole = async (req: AdminRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { role } = req.body;
    
    const user = await prisma.user.update({
      where: { id },
      data: { role }
    });

    await logAudit(req.admin!.id, 'UPDATE_USER_ROLE', user.email, { newRole: role });
    
    return res.status(200).json(createResponse(true, 'User role updated', user));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const deleteUser = async (req: AdminRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const user = await prisma.user.delete({ where: { id } });
    
    await logAudit(req.admin!.id, 'DELETE_USER', user.email);
    
    return res.status(200).json(createResponse(true, 'User deleted', null));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

// Resources Management
export const getResources = async (req: AdminRequest, res: Response) => {
  try {
    const resources = await prisma.learningResource.findMany({ orderBy: { createdAt: 'desc' } });
    return res.status(200).json(createResponse(true, 'Resources fetched', resources));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const createResource = async (req: AdminRequest, res: Response) => {
  try {
    const data = req.body;
    const resource = await prisma.learningResource.create({ data });
    await logAudit(req.admin!.id, 'CREATE_RESOURCE', resource.title);
    return res.status(201).json(createResponse(true, 'Resource created', resource));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const updateResource = async (req: AdminRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const data = req.body;
    const resource = await prisma.learningResource.update({ where: { id }, data });
    await logAudit(req.admin!.id, 'UPDATE_RESOURCE', resource.title);
    return res.status(200).json(createResponse(true, 'Resource updated', resource));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const deleteResource = async (req: AdminRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const resource = await prisma.learningResource.delete({ where: { id } });
    await logAudit(req.admin!.id, 'DELETE_RESOURCE', resource.title);
    return res.status(200).json(createResponse(true, 'Resource deleted', null));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

// Prompts Management
export const getPrompts = async (req: AdminRequest, res: Response) => {
  try {
    const prompts = await prisma.promptTemplate.findMany();
    return res.status(200).json(createResponse(true, 'Prompts fetched', prompts));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

export const updatePrompt = async (req: AdminRequest, res: Response) => {
  try {
    const id = req.params.id as string;
    const { promptText, version } = req.body;
    const prompt = await prisma.promptTemplate.update({
      where: { id },
      data: { promptText, version: version + 1 }
    });
    await logAudit(req.admin!.id, 'UPDATE_PROMPT', prompt.name, { version: prompt.version });
    return res.status(200).json(createResponse(true, 'Prompt updated', prompt));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

// Notifications
export const createNotification = async (req: AdminRequest, res: Response) => {
  try {
    const { title, message, type, audience } = req.body;
    const notification = await prisma.announcement.create({
      data: { title, message, type, audience }
    });
    await logAudit(req.admin!.id, 'CREATE_ANNOUNCEMENT', title);
    return res.status(201).json(createResponse(true, 'Notification sent', notification));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

// Analytics
export const getAnalytics = async (req: AdminRequest, res: Response) => {
  try {
    const analytics = await prisma.platformAnalytics.findMany({
      orderBy: { date: 'desc' },
      take: 100
    });
    return res.status(200).json(createResponse(true, 'Analytics fetched', analytics));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};

// Audit Logs
export const getAuditLogs = async (req: AdminRequest, res: Response) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: { admin: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100
    });
    return res.status(200).json(createResponse(true, 'Audit logs fetched', logs));
  } catch (error: any) {
    return res.status(500).json(createResponse(false, error.message));
  }
};
