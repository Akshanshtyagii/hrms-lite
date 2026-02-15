import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.attendance.deleteMany();
  await prisma.employee.deleteMany();

  const e1 = await prisma.employee.create({
    data: {
      employeeId: 'EMP001',
      fullName: 'Jane Doe',
      email: 'jane.doe@company.com',
      department: 'Engineering',
    },
  });

  const e2 = await prisma.employee.create({
    data: {
      employeeId: 'EMP002',
      fullName: 'John Smith',
      email: 'john.smith@company.com',
      department: 'HR',
    },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await prisma.attendance.createMany({
    data: [
      { employeeId: e1.id, date: today, status: 'Present' },
      { employeeId: e1.id, date: yesterday, status: 'Present' },
      { employeeId: e2.id, date: today, status: 'Absent' },
      { employeeId: e2.id, date: yesterday, status: 'Present' },
    ],
  });

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
