import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Departments
  const interior = await prisma.department.upsert({
    where: { name: 'Interior' },
    update: {},
    create: { name: 'Interior', description: 'Passport, National ID, etc.' }
  });
  const commerce = await prisma.department.upsert({
    where: { name: 'Commerce' },
    update: {},
    create: { name: 'Commerce', description: 'Business licenses, etc.' }
  });
  const housing = await prisma.department.upsert({
    where: { name: 'Housing' },
    update: {},
    create: { name: 'Housing', description: 'Land registration, etc.' }
  });

  // Services
  await prisma.service.createMany({
    data: [
      { name: 'Passport Renewal', description: 'Renew your passport', fee: 50, departmentId: interior.id },
      { name: 'National ID Update', description: 'Update ID information', fee: 10, departmentId: interior.id },
      { name: 'Business License', description: 'Apply for a business license', fee: 100, departmentId: commerce.id },
      { name: 'Land Registration', description: 'Register land ownership', fee: 75, departmentId: housing.id },
    ],
    skipDuplicates: true
  });

  // Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: 'admin@egov.local' },
    update: {},
    create: {
      email: 'admin@egov.local',
      password: adminPassword,
      name: 'System Admin',
      role: 'ADMIN'
    }
  });

  // Officer
  const officerPassword = await bcrypt.hash('officer123', 10);
  await prisma.user.upsert({
    where: { email: 'officer@interior.local' },
    update: {},
    create: {
      email: 'officer@interior.local',
      password: officerPassword,
      name: 'Interior Officer',
      role: 'OFFICER',
      departmentId: interior.id
    }
  });

  // Citizen
  const citizenPassword = await bcrypt.hash('citizen123', 10);
  await prisma.user.upsert({
    where: { email: 'citizen@example.com' },
    update: {},
    create: {
      email: 'citizen@example.com',
      password: citizenPassword,
      name: 'John Citizen',
      role: 'CITIZEN',
      nationalId: 'CIT1234567'
    }
  });

  console.log('Seed complete.');
}

main().catch(e => {
  console.error(e);
  process.exit(1);
}).finally(async () => {
  await prisma.$disconnect();
});
