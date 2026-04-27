import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import authRoutes from '../routes/auth.routes';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Mock Prisma
vi.mock('../lib/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
  },
}));

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);

describe('Auth Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      const userData = { email: 'test@example.com', password: 'password123', name: 'Test User' };
      
      (prisma.user.findUnique as any).mockResolvedValue(null);
      (prisma.user.create as any).mockResolvedValue({
        id: '123',
        ...userData,
        password: 'hashed_password'
      });

      const response = await request(app)
        .post('/api/auth/register')
        .send(userData);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('token');
      expect(response.body.user.email).toBe(userData.email);
    });

    it('should fail if user already exists', async () => {
      (prisma.user.findUnique as any).mockResolvedValue({ id: '123', email: 'test@example.com' });

      const response = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com', password: 'password123' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('User already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with correct credentials', async () => {
      const password = 'password123';
      const hashedPassword = await bcrypt.hash(password, 10);
      
      (prisma.user.findUnique as any).mockResolvedValue({
        id: '123',
        email: 'test@example.com',
        password: hashedPassword,
        name: 'Test User'
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('token');
    });

    it('should fail with incorrect password', async () => {
      (prisma.user.findUnique as any).mockResolvedValue({
        id: '123',
        email: 'test@example.com',
        password: 'hashed_password'
      });

      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com', password: 'wrong_password' });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Invalid credentials');
    });
  });

  describe('GET /api/auth/me', () => {
    it('should return current user from database', async () => {
      (prisma.user.findUnique as any).mockResolvedValue({
        id: '123',
        email: 'test@example.com',
        name: 'Database Name',
      });

      const token = jwt.sign({ userId: '123' }, 'your-secret-key');

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(200);
      expect(response.body.user.name).toBe('Database Name');
    });
  });
});
