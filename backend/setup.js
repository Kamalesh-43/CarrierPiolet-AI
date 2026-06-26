const fs = require('fs');
const path = require('path');

const baseDir = __dirname;

const files = {
  'tsconfig.json': `{
  "compilerOptions": {
    "target": "es2022",
    "module": "commonjs",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*", "prisma/**/*"],
  "exclude": ["node_modules", "dist"]
}`,
  '.env.example': `PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://user:password@localhost:5432/careerpilot?schema=public"
`,
  'prisma/schema.prisma': `generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id                    String                 @id @default(uuid())
  email                 String                 @unique
  passwordHash          String?
  googleId              String?                @unique
  firstName             String
  lastName              String?
  targetRole            String?
  createdAt             DateTime               @default(now())
  updatedAt             DateTime               @updatedAt

  resumeAnalyses        ResumeAnalysis[]
  githubAnalyses        GithubAnalysis[]
  roadmaps              Roadmap[]
  projectRecommendations ProjectRecommendation[]
  interviewReports      InterviewReport[]
}

model ResumeAnalysis {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  score        Int
  feedback     String
  parsedSkills String[]
  createdAt    DateTime @default(now())
}

model GithubAnalysis {
  id               String   @id @default(uuid())
  userId           String
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  githubUsername   String
  topLanguages     String[]
  codeQualityScore Int
  feedback         String
  createdAt        DateTime @default(now())
}

model Roadmap {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  targetRole  String
  timeline    Json
  status      String   @default("IN_PROGRESS")
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}

model ProjectRecommendation {
  id          String   @id @default(uuid())
  userId      String
  user        User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  title       String
  description String
  difficulty  String
  techStack   String[]
  createdAt   DateTime @default(now())
}

model InterviewReport {
  id               String   @id @default(uuid())
  userId           String
  user             User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  overallScore     Int
  feedbackSummary  String
  detailedFeedback Json
  createdAt        DateTime @default(now())
}
`,
  'prisma/seed.ts': `import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');
  // Add seed data if needed later
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
`,
  'src/config/env.ts': `import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../.env') });

export const config = {
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || 'development',
  databaseUrl: process.env.DATABASE_URL || '',
};
`,
  'src/config/database.ts': `import { PrismaClient } from '@prisma/client';
import { config } from './env';

const prisma = new PrismaClient({
  log: config.env === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

export const connectDB = async () => {
  try {
    await prisma.$connect();
    console.log('Database connected successfully');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

export default prisma;
`,
  'src/utils/response.util.ts': `export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

export const createResponse = <T>(
  success: boolean,
  message: string,
  data?: T
): ApiResponse<T> => {
  return {
    success,
    message,
    ...(data !== undefined && { data }),
  };
};
`,
  'src/middlewares/error.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import { createResponse } from '../utils/response.util';
import { config } from '../config/env';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  res.status(statusCode).json(
    createResponse(
      false,
      message,
      config.env === 'development' ? { stack: err.stack } : undefined
    )
  );
};
`,
  'src/middlewares/notFound.middleware.ts': `import { Request, Response, NextFunction } from 'express';
import { createResponse } from '../utils/response.util';

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  res.status(404).json(
    createResponse(false, \`Resource not found: \${req.method} \${req.originalUrl}\`)
  );
};
`,
  'src/middlewares/validate.middleware.ts': `import { Request, Response, NextFunction } from 'express';
// Assuming you'll use Zod or Joi in the future
export const validate = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // Validation logic here
    next();
  };
};
`,
  'src/app.ts': `import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.middleware';
import { notFoundHandler } from './middlewares/notFound.middleware';
import { createResponse } from './utils/response.util';
import { config } from './config/env';

const app: Express = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'CareerPilot API is running',
    timestamp: new Date().toISOString(),
    environment: config.env,
  });
});

// 404 Handler
app.use(notFoundHandler);

// Global Error Handler
app.use(errorHandler);

export default app;
`,
  'src/server.ts': `import app from './app';
import { connectDB } from './config/database';
import { config } from './config/env';

const startServer = async () => {
  await connectDB();

  app.listen(config.port, () => {
    console.log(\`CareerPilot API running on port \${config.port}\`);
  });
};

startServer();
`,
  'README.md': `# CareerPilot AI Backend
This is the backend foundation for the CareerPilot AI platform.

## Setup
1. \`npm install\`
2. Set up your \`.env\` file based on \`.env.example\`
3. \`npx prisma generate\`
4. \`npx prisma migrate dev\`
5. \`npm run dev\`
`
};

const dirs = [
  'prisma',
  'src/config',
  'src/controllers',
  'src/routes',
  'src/services',
  'src/middlewares',
  'src/utils',
  'src/types'
];

dirs.forEach(d => {
  const p = path.join(baseDir, d);
  if (!fs.existsSync(p)) {
    fs.mkdirSync(p, { recursive: true });
  }
});

for (const [file, content] of Object.entries(files)) {
  fs.writeFileSync(path.join(baseDir, file), content);
}
console.log('Backend scaffolded successfully.');
