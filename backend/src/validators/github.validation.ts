import { z } from 'zod';

export const analyzeGithubSchema = z.object({
  username: z.string().min(1, 'GitHub username is required'),
});
