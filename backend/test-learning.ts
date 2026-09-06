import * as learningService from './src/services/learning.service';
import prisma from './src/config/database';

async function run() {
  try {
    const user = await prisma.user.findFirst();
    console.log('Testing getRecommendedCourses...');
    const courses = await learningService.getRecommendedCourses();
    console.log('Courses count:', courses.length);

    if (user) {
      console.log('Testing getUserProgress for user:', user.id);
      const progress = await learningService.getUserProgress(user.id);
      console.log('Progress count:', progress.length);
    }
  } catch (err: any) {
    console.error('Learning test error:', err);
  }
}

run();
