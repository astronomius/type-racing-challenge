'use client';

import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export default function LobbyScreen() {
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [joiningRoom, setJoiningRoom] = useState(false);
  const [error, setError] = useState('');

  const createRoom = useGameStore((s) => s.createRoom);
  const joinRoom = useGameStore((s) => s.joinRoom);

  const handleCreate = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!name.trim() || creatingRoom) return;
    setError('');
    setCreatingRoom(true);
    try {
      await createRoom(name.trim());
    } catch {
      setError('Could not create room. Please try again.');
    } finally {
      setCreatingRoom(false);
    }
  };

  const handleJoin = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!name.trim() || !roomCode.trim() || joiningRoom) return;
    setError('');
    setJoiningRoom(true);
    try {
      await joinRoom(name.trim(), roomCode.trim());
    } catch {
      setError('Could not join room. Check the code and try again.');
    } finally {
      setJoiningRoom(false);
    }
  };

  const nameValid = name.trim().length > 0;
  const joinValid = nameValid && roomCode.trim().length > 0;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black overflow-hidden relative">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-fuchsia-600/30 blur-[100px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/30 blur-[100px] animate-pulse pointer-events-none" />

      <div className="z-10 w-full max-w-md p-8 backdrop-blur-xl bg-white/10 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] border border-white/20">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2 font-[Outfit]">TypeRacer</h1>
          <p className="text-indigo-200 text-lg">Real-time multiplayer typing test</p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/20 border border-rose-500/30 text-rose-300 text-sm text-center">
            {error}
          </div>
        )}

        {/* Name input */}
        <div className="relative mb-6">
          <input
            type="text"
            id="playerName"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-6 py-4 bg-black/30 border border-indigo-500/30 rounded-2xl text-white placeholder-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all duration-300 text-lg"
            maxLength={15}
            autoComplete="off"
          />
        </div>

        {/* Create Room */}
        <button
          onClick={handleCreate}
          disabled={!nameValid || creatingRoom}
          className={`w-full py-4 rounded-2xl text-lg font-bold text-white shadow-lg transition-all duration-300 transform mb-4
            ${nameValid && !creatingRoom
              ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 hover:-translate-y-1 cursor-pointer'
              : 'bg-white/10 cursor-not-allowed opacity-50'}`}
        >
          {creatingRoom ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Creating…
            </span>
          ) : 'Create Room'}
        </button>

        {/* Divider */}
        <div className="flex items-center gap-3 my-4">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-indigo-300/60 text-sm">or join existing</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Room code input */}
        <div className="relative mb-4">
          <input
            type="text"
            id="roomCode"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            placeholder="Room Code"
            className="w-full px-6 py-4 bg-black/30 border border-indigo-500/30 rounded-2xl text-white placeholder-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300 text-lg tracking-widest font-mono"
            maxLength={20}
            autoComplete="off"
          />
        </div>

        {/* Join Room */}
        <button
          onClick={handleJoin}
          disabled={!joinValid || joiningRoom}
          className={`w-full py-4 rounded-2xl text-lg font-bold text-white shadow-lg transition-all duration-300 transform
            ${joinValid && !joiningRoom
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 hover:-translate-y-1 cursor-pointer'
              : 'bg-white/10 cursor-not-allowed opacity-50'}`}
        >
          {joiningRoom ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Joining…
            </span>
          ) : 'Join Room'}
        </button>
      </div>
    </div>
  );
}
