// jest.setup.ts
// This file can be used for global test setup, e.g., mocking Prisma

import { PrismaClient } from '@prisma/client';
import { mockDeep, mockReset, DeepMockProxy } from 'jest-mock-extended';

import { prisma } from './src/models/prisma';

// Mock PrismaClient
jest.mock('./src/models/prisma', () => ({
  __esModule: true,
  prisma: mockDeep<PrismaClient>(),
}));

// Cast prisma to DeepMockProxy type for better type inference in tests
export const prismaMock = prisma as unknown as DeepMockProxy<PrismaClient>;

beforeEach(() => {
  // Reset all mocks before each test
  mockReset(prismaMock);
});
