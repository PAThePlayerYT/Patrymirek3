import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data (optional, for development)
  await prisma.session.deleteMany({});
  await prisma.task.deleteMany({});
  await prisma.project.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding database...');

  const hashedPassword = await bcrypt.hash('password123', 10);

  const user1 = await prisma.user.create({
    data: {
      email: 'john.doe@example.com',
      password: hashedPassword,
      name: 'John Doe',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'jane.smith@example.com',
      password: hashedPassword,
      name: 'Jane Smith',
    },
  });

  const project1 = await prisma.project.create({
    data: {
      name: 'Website Redesign',
      description: 'Redesigning the company website for better UX and modern look.',
      userId: user1.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App Development',
      description: 'Developing a new mobile application for iOS and Android.',
      userId: user1.id,
    },
  });

  const project3 = await prisma.project.create({
    data: {
      name: 'Backend API Refactor',
      description: 'Refactoring existing API endpoints and improving performance.',
      userId: user2.id,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Design homepage layout',
        description: 'Create Figma designs for the new homepage.',
        status: 'in-progress',
        priority: 'high',
        projectId: project1.id,
        assignedToId: user1.id,
        dueDate: new Date(new Date().setDate(new Date().getDate() + 7)), // 7 days from now
      },
      {
        title: 'Develop user authentication',
        description: 'Implement JWT-based authentication for login/register.',
        status: 'pending',
        priority: 'high',
        projectId: project1.id,
        assignedToId: user2.id,
        dueDate: new Date(new Date().setDate(new Date().getDate() + 14)),
      },
      {
        title: 'Set up database schema',
        description: 'Define tables for users, projects, and tasks.',
        status: 'completed',
        priority: 'medium',
        projectId: project2.id,
        assignedToId: user1.id,
        dueDate: new Date(new Date().setDate(new Date().getDate() - 3)), // 3 days ago
      },
      {
        title: 'Implement push notifications',
        description: 'Integrate Firebase Cloud Messaging for mobile notifications.',
        status: 'pending',
        priority: 'medium',
        projectId: project2.id,
        assignedToId: user2.id,
      },
      {
        title: 'Optimize database queries',
        description: 'Analyze and improve performance of slow queries.',
        status: 'in-progress',
        priority: 'high',
        projectId: project3.id,
        assignedToId: user2.id,
        dueDate: new Date(new Date().setDate(new Date().getDate() + 10)),
      },
    ],
  });

  console.log('Database seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
