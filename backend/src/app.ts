import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/notFound.middleware';
import { createResponse } from './utils/response.util';
import { config } from './config/env';

import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth.routes';
import passport from './config/passport';

const app: Express = express();
app.use(passport.initialize());

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests, please try again later.',
});
app.use(limiter);

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'CareerPilot API is running',
    timestamp: new Date().toISOString(),
    environment: config.env,
  });
});

app.use('/api/auth', authRoutes);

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

// Global Error Handler
app.use(errorHandler);

export default app;
