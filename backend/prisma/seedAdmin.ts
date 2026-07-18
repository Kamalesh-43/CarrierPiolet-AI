import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding initial Admin account...');
  
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: 'admin@careerpilot.ai' }
  });

  if (existingAdmin) {
    console.log('Admin already exists.');
    return;
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  await prisma.admin.create({
    data: {
      name: 'Super Admin',
      email: 'admin@careerpilot.ai',
      password: hashedPassword,
      role: 'SUPER_ADMIN'
    }
  });

  console.log('Created Super Admin: admin@careerpilot.ai / admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
