import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';
import { createResponse } from '../utils/response.util';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface AdminRequest extends Request {
  admin?: {
    id: string;
    role: string;
  };
}

export const authenticateAdmin = async (req: AdminRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    let token = '';

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies && req.cookies.adminToken) {
      token = req.cookies.adminToken;
    }

    if (!token) {
      res.status(401).json(createResponse(false, 'Unauthorized: No token provided'));
      return;
    }

    const decoded = verifyToken(token);
    
    // Check if the role is an admin role
    const adminRoles = ['SUPER_ADMIN', 'ADMIN', 'MODERATOR'];
    if (!decoded.role || !adminRoles.includes(decoded.role)) {
      res.status(403).json(createResponse(false, 'Forbidden: Admin access required'));
      return;
    }

    // Verify admin still exists in the DB
    const adminExists = await prisma.admin.findUnique({
      where: { id: decoded.id }
    });

    if (!adminExists) {
      res.status(401).json(createResponse(false, 'Unauthorized: Admin not found'));
      return;
    }

    req.admin = { id: decoded.id, role: decoded.role };
    next();
  } catch (error: any) {
    res.status(401).json(createResponse(false, 'Unauthorized: Invalid or expired token'));
  }
};

export const requireSuperAdmin = (req: AdminRequest, res: Response, next: NextFunction): void => {
  if (req.admin?.role !== 'SUPER_ADMIN') {
    res.status(403).json(createResponse(false, 'Forbidden: Super Admin access required'));
    return;
  }
  next();
};
