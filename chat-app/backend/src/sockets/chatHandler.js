const jwt = require('jsonwebtoken');
const Message = require('../models/Message');
const User = require('../models/User');

module.exports = (io) => {
  // ─── Socket Authentication Middleware ───────────────────────────
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) return next(new Error('Authentication error: no token'));
    try {
      socket.user = jwt.verify(token, process.env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Authentication error: invalid token'));
    }
  });

  // ─── Connection Handler ─────────────────────────────────────────
  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.user.id}`);

    // Mark user online
    await User.findByIdAndUpdate(socket.user.id, { isOnline: true });
    socket.broadcast.emit('user:presence', { userId: socket.user.id, online: true });

    // ── Join Room ──────────────────────────────────────────────────
    socket.on('room:join', async ({ roomId }) => {
      socket.join(roomId);

      // Send message history
      const history = await Message.find({ room: roomId })
        .sort({ createdAt: -1 })
        .limit(50)
        .populate('sender', 'username avatar');

      socket.emit('room:history', history.reverse());

      // Notify room of new member
      const user = await User.findById(socket.user.id).select('username');
      socket.to(roomId).emit('message:receive', {
        _id: Date.now().toString(),
        type: 'system',
        content: `${user.username} joined the room`,
        createdAt: new Date(),
      });
    });

    // ── Leave Room ─────────────────────────────────────────────────
    socket.on('room:leave', async ({ roomId }) => {
      socket.leave(roomId);
      const user = await User.findById(socket.user.id).select('username');
      socket.to(roomId).emit('message:receive', {
        _id: Date.now().toString(),
        type: 'system',
        content: `${user.username} left the room`,
        createdAt: new Date(),
      });
    });

    // ── Send Message ───────────────────────────────────────────────
    socket.on('message:send', async ({ roomId, content }) => {
      if (!content || !content.trim()) return;

      const msg = await Message.create({
        room: roomId,
        sender: socket.user.id,
        content: content.trim(),
      });

      const populated = await msg.populate('sender', 'username avatar');
      io.to(roomId).emit('message:receive', populated);
    });

    // ── Typing Indicator ───────────────────────────────────────────
    socket.on('user:typing', ({ roomId, isTyping }) => {
      socket.to(roomId).emit('user:typing', {
        userId: socket.user.id,
        isTyping,
      });
    });

    // ── Disconnect ─────────────────────────────────────────────────
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.user.id}`);
      await User.findByIdAndUpdate(socket.user.id, {
        isOnline: false,
        lastSeen: Date.now(),
      });
      socket.broadcast.emit('user:presence', {
        userId: socket.user.id,
        online: false,
      });
    });
  });
};
