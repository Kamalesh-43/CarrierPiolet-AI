import { Router } from 'express';
import { authenticateAdmin, requireSuperAdmin } from '../middlewares/adminAuth.middleware';
import {
  adminLogin,
  getDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getResources,
  createResource,
  updateResource,
  deleteResource,
  getPrompts,
  updatePrompt,
  createNotification,
  getAnalytics,
  getAuditLogs
} from '../controllers/admin.controller';

const router = Router();

// Auth
router.post('/login', adminLogin);

// Protected Admin Routes
router.use(authenticateAdmin);

router.get('/dashboard', getDashboardStats);
router.get('/analytics', getAnalytics);

// Users
router.get('/users', getUsers);
router.patch('/users/:id', requireSuperAdmin, updateUserRole);
router.delete('/users/:id', requireSuperAdmin, deleteUser);

// Resources
router.get('/resources', getResources);
router.post('/resources', createResource);
router.put('/resources/:id', updateResource);
router.delete('/resources/:id', deleteResource);

// Prompts
router.get('/prompts', getPrompts);
router.put('/prompts/:id', updatePrompt);

// Notifications
router.post('/notifications', createNotification);

// Audit Logs
router.get('/audit-logs', getAuditLogs);

export default router;
