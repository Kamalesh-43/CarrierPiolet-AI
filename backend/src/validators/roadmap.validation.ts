import { z } from 'zod';

export const generateRoadmapSchema = z.object({
  targetRole: z.string(),
  dailyStudyTime: z.number().min(1).max(24),
  durationWeeks: z.number().optional(), // AI will generate this if not provided, but good to have
  learningPreference: z.string().optional()
});

export const updateRoadmapProgressSchema = z.object({
  progress: z.number().min(0).max(100),
  status: z.enum(['IN_PROGRESS', 'COMPLETED', 'ABANDONED']).optional()
});
