import { z } from 'zod';

export const calculateReadinessSchema = z.object({
  targetRole: z.string().optional(),
});
