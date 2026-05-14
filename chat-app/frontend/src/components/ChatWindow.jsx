import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';

function MessageBubble({ msg, isOwn }) {
  const time = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (msg.type === 'system') {
    return (
      <div className="flex justify-center my-2">
        <span className="text-xs text-slate-500 bg-slate-800 px-3 py-1 rounded-full">{msg.content}</span>
      </div>
    );
  }

  return (
    <div className={`flex items-end gap-2 ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
      {!isOwn && (
        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mb-1">
          {msg.sender?.username?.[0]?.toUpperCase() || '?'}
        </div>
      )}
      <div className={`max-w-xs lg:max-w-md ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
        {!isOwn && (
          <span className="text-xs text-slate-400 mb-1 ml-1">{msg.sender?.username}</span>
        )}
        <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
          isOwn
            ? 'bg-blue-600 text-white rounded-br-sm'
            : 'bg-slate-700 text-slate-100 rounded-bl-sm'
        }`}>
          {msg.content}
        </div>
        <span className="text-xs text-slate-500 mt-1 mx-1">{time}</span>
      </div>
    </div>
  );
}

export default function ChatWindow({ room, messages, onSendMessage, typingUsers }) {
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSend(e);
    }
  };

  if (!room) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-slate-800 text-slate-400">
        <svg className="w-20 h-20 mb-4 text-slate-600" fill="currentColor" viewBox="0 0 24 24">
          <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-2 10H6V10h12v2zm0-3H6V7h12v2z"/>
        </svg>
        <p className="text-xl font-semibold text-slate-300">Select a room to start chatting</p>
        <p className="text-sm mt-2">Choose a room from the sidebar or create a new one</p>
      </div>
    );
  }

  const typingList = Object.entries(typingUsers)
    .filter(([id, val]) => val && id !== user?._id)
    .map(([id]) => id);

  return (
    <div className="flex-1 flex flex-col bg-slate-800 h-full overflow-hidden">
      {/* Room header */}
      <div className="px-6 py-4 border-b border-slate-700 bg-slate-900 flex items-center gap-3">
        <span className="text-2xl text-slate-400 font-light">#</span>
        <div>
          <h2 className="text-white font-semibold">{room.name}</h2>
          {room.description && <p className="text-slate-400 text-xs">{room.description}</p>}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {messages.length === 0 && (
          <div className="text-center text-slate-500 py-12">
            <p className="text-lg">No messages yet</p>
            <p className="text-sm mt-1">Be the first to say something in #{room.name}!</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <MessageBubble
            key={msg._id || i}
            msg={msg}
            isOwn={msg.sender?._id === user?._id || msg.sender === user?._id}
          />
        ))}
        {typingList.length > 0 && (
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <div className="flex gap-1">
              <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
              <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
              <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
            </div>
            <span>Someone is typing...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-700 bg-slate-900">
        <form onSubmit={handleSend} className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Message #${room.name}`}
            className="flex-1 px-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="p-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition shadow-lg shadow-blue-600/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
