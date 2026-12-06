import request from 'supertest';
import express from 'express';
import { Pool } from 'pg';
import { authRoutes } from '../modules/auth/auth.routes';

const app = express();
app.use(express.json());
// Use a mock pool for tests
const mockPool = {
  query: jest.fn(),
} as unknown as Pool;
app.use('/api/auth', authRoutes(mockPool));

describe('Auth API', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/auth/register', () => {
    it('should register a new user successfully', async () => {
      // Mock DB response
      mockPool.query = jest.fn().mockResolvedValue({
        rows: [{ id: '123', email: 'test@test.com', role: 'customer' }],
      });

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@test.com',
          password: 'password123',
          firstName: 'Test',
          lastName: 'User',
          role: 'customer'
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe('test@test.com');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should fail if user does not exist', async () => {
      // Mock DB response (empty)
      mockPool.query = jest.fn().mockResolvedValue({ rows: [] });

      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'wrong@test.com', password: 'wrong' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toBe('Invalid credentials');
    });
  });
});