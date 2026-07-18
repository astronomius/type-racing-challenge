'use client';

import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export default function JoinScreen() {
  const [name, setName] = useState('');
  const [isJoining, setIsJoining] = useState(false);
  const connect = useGameStore((state) => state.connect);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isJoining) return;
    
    setIsJoining(true);
    try {
      await connect(name.trim());
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black overflow-hidden relative">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-fuchsia-600/30 blur-[100px] animate-pulse pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/30 blur-[100px] animate-pulse pointer-events-none delay-1000" />
      
      <div className="z-10 w-full max-w-md p-8 backdrop-blur-xl bg-white/10 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] border border-white/20 transform transition-all duration-500 hover:scale-[1.02]">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400 mb-2 font-[Outfit]">TypeRacer</h1>
          <p className="text-indigo-200 text-lg">Real-time multiplayer typing test</p>
        </div>

        <form onSubmit={handleJoin} className="space-y-6">
          <div className="relative group">
            <input
              type="text"
              id="playerName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-6 py-4 bg-black/30 border border-indigo-500/30 rounded-2xl text-white placeholder-indigo-300/50 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 focus:border-transparent transition-all duration-300 text-lg group-hover:bg-black/40"
              maxLength={15}
              autoComplete="off"
            />
          </div>
          
          <button
            type="submit"
            disabled={!name.trim() || isJoining}
            className={`w-full py-4 rounded-2xl text-lg font-bold text-white shadow-lg transition-all duration-300 transform
              ${name.trim() && !isJoining 
                ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 hover:shadow-fuchsia-500/25 hover:-translate-y-1 cursor-pointer' 
                : 'bg-white/10 cursor-not-allowed opacity-50'}`}
          >
            {isJoining ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Joining...
              </span>
            ) : (
              'Join Game'
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
