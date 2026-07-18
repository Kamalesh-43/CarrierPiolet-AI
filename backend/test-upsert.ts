import * as dotenv from 'dotenv';
dotenv.config();

const prisma = new PrismaClient();

async function run() {
  const user = await prisma.user.findFirst();
  if (!user) {
    console.log('no user');
    return;
  }

  try {
    const resume = await prisma.builderResume.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        content: { test: true } as any
      },
      update: {
        content: { test: true } as any
      }
    });
    console.log('Upsert worked:', !!resume);
  } catch (err: any) {
    console.error('ERROR OCCURRED:');
    console.error(err);
  }
}

run();
