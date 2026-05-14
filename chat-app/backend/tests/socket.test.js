process.env.JWT_SECRET = 'test-secret-key';

const jwt = require('jsonwebtoken');

describe('Socket.io JWT Handshake Logic', () => {
  const verifySocketToken = (token) => {
    if (!token) throw new Error('No token');
    return jwt.verify(token, process.env.JWT_SECRET);
  };

  it('should verify a valid token and extract user payload', () => {
    const token = jwt.sign({ id: 'socket-user-1' }, 'test-secret-key', { expiresIn: '1h' });
    const payload = verifySocketToken(token);
    expect(payload.id).toBe('socket-user-1');
  });

  it('should throw on missing token', () => {
    expect(() => verifySocketToken(null)).toThrow('No token');
  });

  it('should throw on tampered token', () => {
    const token = jwt.sign({ id: 'user' }, 'wrong-secret');
    expect(() => verifySocketToken(token)).toThrow();
  });

  it('should throw on expired token', () => {
    const token = jwt.sign({ id: 'user' }, 'test-secret-key', { expiresIn: '-1s' });
    expect(() => verifySocketToken(token)).toThrow();
  });
});

describe('Message Content Validation', () => {
  const validateMessage = (content) => {
    if (!content || !content.trim()) return false;
    if (content.trim().length > 2000) return false;
    return true;
  };

  it('should accept a valid message', () => {
    expect(validateMessage('Hello, world!')).toBe(true);
  });

  it('should reject empty string', () => {
    expect(validateMessage('')).toBe(false);
  });

  it('should reject whitespace-only message', () => {
    expect(validateMessage('   ')).toBe(false);
  });

  it('should reject null message', () => {
    expect(validateMessage(null)).toBe(false);
  });

  it('should reject message exceeding 2000 characters', () => {
    expect(validateMessage('a'.repeat(2001))).toBe(false);
  });

  it('should accept message of exactly 2000 characters', () => {
    expect(validateMessage('a'.repeat(2000))).toBe(true);
  });
});
