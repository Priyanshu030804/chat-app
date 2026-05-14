process.env.JWT_SECRET = 'test-secret-key';
process.env.MONGO_URI = 'mongodb://localhost:27017/chat-test';

// Mock mongoose to avoid real DB connection
jest.mock('mongoose', () => ({
  connect: jest.fn().mockResolvedValue({}),
  connection: { host: 'localhost' },
  Schema: jest.fn().mockImplementation(function(def, opts) {
    this.def = def;
    this.pre = jest.fn();
    this.methods = {};
    this.index = jest.fn();
  }),
  model: jest.fn().mockReturnValue({}),
  Types: { ObjectId: String },
}));

// Mock models
jest.mock('../src/models/User', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
}));

jest.mock('../src/models/Room', () => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
}));

jest.mock('../src/models/Message', () => ({
  find: jest.fn(),
  create: jest.fn(),
}));

const request = require('supertest');
const app = require('../src/app');

describe('Health Check', () => {
  it('GET /api/health should return 200 with status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('timestamp');
  });
});

describe('Auth Routes', () => {
  const User = require('../src/models/User');

  beforeEach(() => jest.clearAllMocks());

  it('POST /api/auth/register – should return 400 if fields missing', async () => {
    const res = await request(app).post('/api/auth/register').send({ username: 'test' });
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  it('POST /api/auth/register – should return 400 if user already exists', async () => {
    User.findOne.mockResolvedValue({ _id: 'existingUser' });
    const res = await request(app).post('/api/auth/register').send({
      username: 'existing', email: 'e@e.com', password: 'password123',
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already taken|already registered/);
  });

  it('POST /api/auth/login – should return 400 if fields missing', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'test@test.com' });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login – should return 401 for wrong credentials', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null)
    });
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@test.com', password: 'wrongpass',
    });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me – should return 401 without token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('404 Handler', () => {
  it('should return 404 for unknown routes', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error', 'Route not found');
  });
});
