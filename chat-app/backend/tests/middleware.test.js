const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'test-secret-key-for-jest';

const authMiddleware = require('../src/middleware/auth');

describe('JWT Auth Middleware', () => {
  it('should call next() with a valid token', () => {
    const token = jwt.sign({ id: 'user123' }, 'test-secret-key-for-jest', { expiresIn: '1h' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = {};
    const next = jest.fn();
    authMiddleware(req, res, next);
    expect(next).toHaveBeenCalled();
    expect(req.user.id).toBe('user123');
  });

  it('should return 401 when no token is provided', () => {
    const req = { headers: {} };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  it('should return 401 for an invalid token', () => {
    const req = { headers: { authorization: 'Bearer invalid.token.here' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
  });

  it('should return 401 for an expired token', () => {
    const token = jwt.sign({ id: 'user123' }, 'test-secret-key-for-jest', { expiresIn: '-1s' });
    const req = { headers: { authorization: `Bearer ${token}` } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };
    const next = jest.fn();
    authMiddleware(req, res, next);
    expect(res.status).toHaveBeenCalledWith(401);
  });
});
