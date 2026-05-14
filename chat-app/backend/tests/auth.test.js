const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

// Use in-memory MongoDB URI for tests or skip DB tests
process.env.JWT_SECRET = 'test-secret-key-for-jest';
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/chat-test';

describe('Auth Routes', () => {
  describe('POST /api/auth/register', () => {
    it('should return 400 if fields are missing', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 'a@a.com' });
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should return 400 if email or password missing', async () => {
      const res = await request(app).post('/api/auth/login').send({ email: 'a@a.com' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/health', () => {
    it('should return 200 with status ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });
  });
});
