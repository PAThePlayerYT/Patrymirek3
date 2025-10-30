import request from 'supertest';
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import authRoutes from '../routes/auth';
import { errorHandler } from '../middleware/error';
import { AppError } from '../utils/appError';
import { prismaMock } from '../../jest.setup';

// Mock JWT_SECRET to ensure consistent testing
process.env.JWT_SECRET = 'testsecret';
process.env.JWT_EXPIRES_IN = '1h';

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler);

// Mock bcrypt.hash and bcrypt.compare
jest.mock('bcrypt', () => ({
  hash: jest.fn((password: string) => Promise.resolve(`hashed_${password}`)),
  compare: jest.fn((password: string, hash: string) => Promise.resolve(hash === `hashed_${password}`)),
}));

describe('Auth Controller Tests', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      prismaMock.user.create.mockResolvedValueOnce({
        id: 'user123',
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed_password123', // This will be undefined in the actual response
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.user).toHaveProperty('id', 'user123');
      expect(res.body.data.user).toHaveProperty('email', 'test@example.com');
      expect(res.body.data.user).not.toHaveProperty('password');
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 12);
      expect(res.body).toHaveProperty('token');
    });

    it('should return 400 if required fields are missing', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.status).toEqual('fail');
      expect(res.body.message).toEqual('Please provide name, email, and password');
    });

    it('should return 409 if email already exists', async () => {
      prismaMock.user.create.mockRejectedValueOnce({
        code: 'P2002',
        meta: { target: ['email'] },
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Existing User',
          email: 'existing@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(409);
      expect(res.body.status).toEqual('fail');
      expect(res.body.message).toEqual('User with that email already exists.');
    });

    it('should return 500 for other database errors', async () => {
      prismaMock.user.create.mockRejectedValueOnce(new Error('DB connection error'));

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Error User',
          email: 'error@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(500);
      expect(res.body.status).toEqual('error');
      // In test environment, the full error might be exposed
      expect(res.body.message).toEqual('DB connection error');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should log in an existing user successfully', async () => {
      const mockUser = {
        id: 'user123',
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed_password123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      prismaMock.user.findUnique.mockResolvedValueOnce(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true); // Ensure compare returns true

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.status).toEqual('success');
      expect(res.body.data.user).toHaveProperty('id', 'user123');
      expect(res.body.data.user).not.toHaveProperty('password');
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', mockUser.password);
      expect(res.body).toHaveProperty('token');
    });

    it('should return 400 if email or password missing', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.status).toEqual('fail');
      expect(res.body.message).toEqual('Please provide email and password');
    });

    it('should return 401 for incorrect email or password', async () => {
      prismaMock.user.findUnique.mockResolvedValueOnce(null); // User not found

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body.status).toEqual('fail');
      expect(res.body.message).toEqual('Incorrect email or password');

      // Test with wrong password for existing user
      const mockUser = {
        id: 'user123',
        name: 'Test User',
        email: 'test@example.com',
        password: 'hashed_correct_password',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      prismaMock.user.findUnique.mockResolvedValueOnce(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false); // Wrong password

      const res2 = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword',
        });

      expect(res2.statusCode).toEqual(401);
      expect(res2.body.status).toEqual('fail');
      expect(res2.body.message).toEqual('Incorrect email or password');
    });

    it('should return 500 for other login errors', async () => {
      prismaMock.user.findUnique.mockRejectedValueOnce(new Error('DB query error'));

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'error@example.com',
          password: 'password123',
        });

      expect(res.statusCode).toEqual(500);
      expect(res.body.status).toEqual('error');
      expect(res.body.message).toEqual('DB query error');
    });
  });
});
