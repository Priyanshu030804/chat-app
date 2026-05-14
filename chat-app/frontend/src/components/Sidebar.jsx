import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ rooms, activeRoom, onSelectRoom, onCreateRoom, loading }) {
  const { user, logout } = useAuth();
  const [newRoomName, setNewRoomName] = useState('');
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    setCreating(true);
    try {
      await onCreateRoom(newRoomName.trim());
      setNewRoomName('');
      setShowForm(false);
    } finally {
      setCreating(false);
    }
  };

  const avatarLetter = user?.username?.[0]?.toUpperCase() || '?';

  return (
    <div className="w-72 bg-slate-900 border-r border-slate-700 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
          </div>
          <span className="font-bold text-white text-lg">ChatApp</span>
        </div>
        <button
          onClick={logout}
          title="Logout"
          className="text-slate-400 hover:text-red-400 transition p-1.5 rounded-lg hover:bg-slate-800"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
        </button>
      </div>

      {/* Rooms section */}
      <div className="flex-1 overflow-y-auto p-3">
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Rooms</span>
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-blue-400 hover:text-blue-300 transition"
            title="New room"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/>
            </svg>
          </button>
        </div>

        {/* Create room form */}
        {showForm && (
          <form onSubmit={handleCreate} className="mb-3">
            <div className="flex gap-2">
              <input
                autoFocus
                type="text"
                value={newRoomName}
                onChange={e => setNewRoomName(e.target.value)}
                placeholder="Room name..."
                className="flex-1 px-3 py-1.5 bg-slate-700 border border-slate-600 rounded-lg text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={creating || !newRoomName.trim()}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition"
              >
                {creating ? '...' : 'Add'}
              </button>
            </div>
          </form>
        )}

        {/* Room list */}
        {loading ? (
          <div className="text-slate-500 text-sm text-center py-8">Loading rooms...</div>
        ) : rooms.length === 0 ? (
          <div className="text-slate-500 text-sm text-center py-8">No rooms yet. Create one!</div>
        ) : (
          <ul className="space-y-1">
            {rooms.map(room => (
              <li key={room._id}>
                <button
                  onClick={() => onSelectRoom(room)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg transition flex items-center gap-3 group ${
                    activeRoom?._id === room._id
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className={`text-lg ${activeRoom?._id === room._id ? 'text-white' : 'text-slate-500'}`}>#</span>
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{room.name}</p>
                    {room.description && (
                      <p className={`text-xs truncate mt-0.5 ${activeRoom?._id === room._id ? 'text-blue-200' : 'text-slate-500'}`}>
                        {room.description}
                      </p>
                    )}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* User profile footer */}
      <div className="p-3 border-t border-slate-700 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {avatarLetter}
        </div>
        <div className="min-w-0">
          <p className="text-white font-medium text-sm truncate">{user?.username}</p>
          <p className="text-green-400 text-xs flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-400 rounded-full inline-block"></span>
            Online
          </p>
        </div>
      </div>
    </div>
  );
}
