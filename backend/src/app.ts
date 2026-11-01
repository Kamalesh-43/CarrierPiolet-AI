import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import passport from './config/passport';
import prisma from './config/database';
import { config } from './config/env';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/notFound.middleware';

import authRoutes from './routes/auth.routes';
import resumeRoutes from './routes/resume.routes';
import githubRoutes from './routes/github.routes';
import skillGapRoutes from './routes/skillGap.routes';
import roadmapRoutes from './routes/roadmap.routes';
import projectRoutes from './routes/project.routes';
import jobRoutes from './routes/job.routes';
import interviewRoutes from './routes/interview.routes';
import jobReadinessRoutes from './routes/jobReadiness.routes';
import chatRoutes from './routes/chat.routes';
import adminRoutes from './routes/admin.routes';
import portfolioRoutes from './routes/portfolio.routes';
import resumeBuilderRoutes from './routes/resumeBuilder.routes';
import notificationRoutes from './routes/notification.routes';
import emailRoutes from './routes/email.routes';
import reportRoutes from './routes/report.routes';
import learningRoutes from './routes/learning.routes';
import settingsRoutes from './routes/settings.routes';

const app: Express = express();

app.use(passport.initialize());

// Production Security Headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// Compression middleware
app.use(compression());

// CORS Configuration
const rawOrigins = [
  config.corsOrigin,
  config.frontendUrl,
  'https://airoad.pages.dev',
  'http://localhost:3000',
  'http://localhost:5173',
].filter(Boolean);

const allowedOrigins = rawOrigins
  .flatMap((o) => (typeof o === 'string' ? o.split(',') : []))
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, postman)
    if (!origin) return callback(null, true);

    const normalizedOrigin = origin.replace(/\/$/, '');

    // Allow if explicitly configured, matches *.pages.dev, or in development
    if (
      allowedOrigins.includes(normalizedOrigin) ||
      normalizedOrigin.endsWith('.pages.dev') ||
      config.env === 'development'
    ) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy restricts access from origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Serve uploaded files statically if stored locally
app.use('/uploads', express.static('uploads'));

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Health Check Endpoint with Database Connectivity Verification
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    // Verify database connection
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      status: 'ok',
      service: 'CareerPilot API',
      environment: config.env,
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    console.error('Healthcheck DB error:', error.message);
    return res.status(503).json({
      status: 'error',
      service: 'CareerPilot API',
      environment: config.env,
      database: 'disconnected',
      error: config.env === 'development' ? error.message : 'Database ping failed'
    });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/github', githubRoutes);
app.use('/api/skill-gap', skillGapRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/interview', interviewRoutes);
app.use('/api/job-readiness', jobReadinessRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/resume-builder', resumeBuilderRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/learning', learningRoutes);
app.use('/api/settings', settingsRoutes);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
