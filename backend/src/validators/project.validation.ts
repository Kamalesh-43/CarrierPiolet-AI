import { z } from 'zod';

export const recommendProjectsSchema = z.object({
  targetRole: z.string().min(1, 'Target role is required'),
  currentSkills: z.array(z.string()).min(1, 'At least one current skill is required'),
  missingSkills: z.array(z.string()),
  experienceLevel: z.string().min(1, 'Experience level is required')
});
