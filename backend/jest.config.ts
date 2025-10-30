import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/?(*.)+(spec|test).[jt]s?(x)'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coveragePathIgnorePatterns: [
    '/node_modules/',
    'src/index.ts', // Exclude main entry file from coverage
    'src/models/prisma.ts', // Exclude Prisma client setup
    'src/middleware/error.ts', // Exclude generic error handler
    'src/utils/appError.ts' // Exclude custom error class
  ],
};

export default config;
