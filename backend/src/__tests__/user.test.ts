import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import userRoutes from '../routes/user.routes';
import { prisma } from '../lib/prisma';

// Mock Prisma
vi.mock('../lib/prisma', () => ({
  prisma: {
    likedSong: {
      findUnique: vi.fn(),
      create: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
    },
    playlist: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
  },
}));

// Mock Authentication Middleware
vi.mock('../middlewares/auth.middleware', () => ({
  authenticate: (req: any, res: any, next: any) => {
    req.userId = 'user-123';
    next();
  },
}));

const app = express();
app.use(express.json());
app.use('/api/user', userRoutes);

describe('User Controller', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/user/like', () => {
    it('should like a song successfully', async () => {
      (prisma.likedSong.findUnique as any).mockResolvedValue(null);
      (prisma.likedSong.create as any).mockResolvedValue({ id: '1', saavnId: 'song-1', userId: 'user-123' });

      const response = await request(app)
        .post('/api/user/like')
        .send({ saavnId: 'song-1' });

      expect(response.status).toBe(201);
      expect(prisma.likedSong.create).toHaveBeenCalled();
    });

    it('should not create duplicate like', async () => {
      (prisma.likedSong.findUnique as any).mockResolvedValue({ id: '1' });

      const response = await request(app)
        .post('/api/user/like')
        .send({ saavnId: 'song-1' });

      expect(response.status).toBe(200);
      expect(prisma.likedSong.create).not.toHaveBeenCalled();
    });
  });

  describe('GET /api/user/liked', () => {
    it('should fetch all liked songs for a user', async () => {
      const mockLiked = [{ saavnId: 'song-1' }, { saavnId: 'song-2' }];
      (prisma.likedSong.findMany as any).mockResolvedValue(mockLiked);

      const response = await request(app).get('/api/user/liked');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(2);
    });
  });
});
