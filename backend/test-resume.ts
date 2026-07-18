import { PrismaClient } from '@prisma/client';
import { generateResumeContent } from './src/utils/resumeGenerator';
import * as dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function run() {
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('no user');
    return;
  }
  
  const resume = await prisma.resumeAnalysis.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  const github = await prisma.githubAnalysis.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });

  try {
    const content = await generateResumeContent(user, resume, github);
    console.log(content);
  } catch (err: any) {
    console.error('ERROR OCCURRED:');
    console.error(err);
    if (err.stack) console.error(err.stack);
  }
}

run();
