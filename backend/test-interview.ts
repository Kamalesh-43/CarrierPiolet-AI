import prisma from './src/config/database';
import { InterviewService } from './src/services/interview.service';
import * as dotenv from 'dotenv';
dotenv.config();

const interviewService = new InterviewService();

async function run() {
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('No user found');
    return;
  }

  try {
    const result = await interviewService.startInterview(user.id, 'Frontend Engineer', 'TECHNICAL', 'MEDIUM');
    console.log('Success:', result);
  } catch (err: any) {
    console.error('Error in startInterview:', err);
  }
}

run();
