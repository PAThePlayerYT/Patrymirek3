import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // Clear existing data (optional, for development)
  await prisma.task.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.user.deleteMany({});

  const hashedPassword = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.create({
    data: {
      username: 'johndoe',
      email: 'john.doe@example.com',
      password: hashedPassword,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      username: 'janesmith',
      email: 'jane.smith@example.com',
      password: hashedPassword,
    },
  });

  console.log(`Created users: ${user1.username}, ${user2.username}`);

  const project1 = await prisma.project.create({
    data: {
      name: 'My First Project',
      description: 'A sample project to manage tasks.',
      ownerId: user1.id,
      status: 'IN_PROGRESS',
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Second Project for Jane',
      description: 'Another project by Jane.',
      ownerId: user2.id,
      status: 'NOT_STARTED',
    },
  });

  console.log(`Created projects: ${project1.name}, ${project2.name}`);

  await prisma.task.create({
    data: {
      title: 'Setup database',
      description: 'Configure PostgreSQL and Prisma.',
      projectId: project1.id,
      assignedToId: user1.id,
      status: 'DONE',
      priority: 'HIGH',
      dueDate: new Date(new Date().setDate(new Date().getDate() - 2)), // 2 days ago
    },
  });

  await prisma.task.create({
    data: {
      title: 'Implement user authentication',
      description: 'Develop register and login endpoints.',
      projectId: project1.id,
      assignedToId: user1.id,
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      dueDate: new Date(new Date().setDate(new Date().getDate() + 5)), // 5 days from now
    },
  });

  await prisma.task.create({
    data: {
      title: 'Design UI for dashboard',
      projectId: project1.id,
      assignedToId: user1.id,
      status: 'TODO',
      priority: 'MEDIUM',
    },
  });

  await prisma.task.create({
    data: {
      title: 'Research new features',
      description: 'Look into real-time updates for tasks.',
      projectId: project2.id,
      assignedToId: user2.id,
      status: 'TODO',
      priority: 'LOW',
    },
  });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
