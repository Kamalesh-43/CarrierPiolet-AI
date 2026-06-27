import { z } from 'zod';

export const resumeUploadSchema = z.object({
  file: z.any().optional(), // File is handled by Multer
});

// Any other validations related to resume can go here
