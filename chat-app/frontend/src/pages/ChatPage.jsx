import { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

export default function ChatPage() {
  const { token, user } = useAuth();
  const socketRef = useRef(null);

  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [roomsLoading, setRoomsLoading] = useState(true);
  const typingTimeout = useRef(null);

  // ── Initialize Socket.io ─────────────────────────────────────────
  useEffect(() => {
    if (!token) return;

    const socket = io(window.location.origin, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => console.log('Socket connected'));
    socket.on('connect_error', err => console.error('Socket error:', err.message));

    socket.on('message:receive', (msg) => {
      setMessages(prev => [...prev, msg]);
    });

    socket.on('room:history', (history) => {
      setMessages(history);
    });

    socket.on('user:typing', ({ userId, isTyping }) => {
      setTypingUsers(prev => ({ ...prev, [userId]: isTyping }));
    });

    socket.on('user:presence', ({ userId, online }) => {
      console.log(`User ${userId} is now ${online ? 'online' : 'offline'}`);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  // ── Fetch Rooms ──────────────────────────────────────────────────
  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const { data } = await axios.get('/api/rooms', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setRooms(data.rooms);
      } catch (err) {
        console.error('Failed to fetch rooms:', err);
      } finally {
        setRoomsLoading(false);
      }
    };
    fetchRooms();
  }, [token]);

  // ── Select Room ──────────────────────────────────────────────────
  const handleSelectRoom = useCallback((room) => {
    if (activeRoom?._id === room._id) return;

    // Leave current room
    if (activeRoom && socketRef.current) {
      socketRef.current.emit('room:leave', { roomId: activeRoom._id });
    }

    setActiveRoom(room);
    setMessages([]);
    setTypingUsers({});

    if (socketRef.current) {
      socketRef.current.emit('room:join', { roomId: room._id });
    }
  }, [activeRoom]);

  // ── Create Room ──────────────────────────────────────────────────
  const handleCreateRoom = async (name) => {
    try {
      const { data } = await axios.post('/api/rooms', { name }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRooms(prev => [data.room, ...prev]);
      handleSelectRoom(data.room);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create room');
    }
  };

  // ── Send Message ─────────────────────────────────────────────────
  const handleSendMessage = useCallback((content) => {
    if (!socketRef.current || !activeRoom) return;
    socketRef.current.emit('message:send', { roomId: activeRoom._id, content });

    // Stop typing indicator
    socketRef.current.emit('user:typing', { roomId: activeRoom._id, isTyping: false });
    clearTimeout(typingTimeout.current);
  }, [activeRoom]);

  // ── Typing Indicator ─────────────────────────────────────────────
  const handleTyping = useCallback(() => {
    if (!socketRef.current || !activeRoom) return;
    socketRef.current.emit('user:typing', { roomId: activeRoom._id, isTyping: true });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socketRef.current?.emit('user:typing', { roomId: activeRoom._id, isTyping: false });
    }, 2000);
  }, [activeRoom]);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        rooms={rooms}
        activeRoom={activeRoom}
        onSelectRoom={handleSelectRoom}
        onCreateRoom={handleCreateRoom}
        loading={roomsLoading}
      />
      <ChatWindow
        room={activeRoom}
        messages={messages}
        onSendMessage={handleSendMessage}
        onTyping={handleTyping}
        typingUsers={typingUsers}
      />
    </div>
  );
}
