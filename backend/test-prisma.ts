import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const user = await prisma.user.findFirst({
      select: {
        id: true,
        email: true,
        userSettings: true,
      }
    });
    console.log('Success:', user);
  } catch (error) {
    console.error('Prisma Error:', error);
  }
}

main().finally(() => prisma.$disconnect());
