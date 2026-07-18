'use client';

import { useState } from 'react';
import { useGameStore } from '../store/useGameStore';

export default function WaitingRoom() {
  const roomId = useGameStore((s) => s.roomId);
  const mySessionId = useGameStore((s) => s.mySessionId);
  const hostSessionId = useGameStore((s) => s.hostSessionId);
  const players = useGameStore((s) => s.players);
  const startGame = useGameStore((s) => s.startGame);
  const disconnect = useGameStore((s) => s.disconnect);

  const [copied, setCopied] = useState(false);
  const isHost = mySessionId === hostSessionId;

  const handleCopy = () => {
    if (roomId) {
      navigator.clipboard.writeText(roomId).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  const sortedPlayers = Object.entries(players).sort(([, a], [, b]) => {
    const wpmA = typeof a.wpm === 'number' ? a.wpm : 0;
    const wpmB = typeof b.wpm === 'number' ? b.wpm : 0;
    return wpmB - wpmA;
  });

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-black p-4 relative overflow-hidden">
      {/* Decorative glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[35%] h-[35%] rounded-full bg-fuchsia-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[35%] h-[35%] rounded-full bg-cyan-600/20 blur-[100px] pointer-events-none" />

      <div className="z-10 w-full max-w-lg p-8 backdrop-blur-xl bg-white/5 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] border border-white/10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-white font-[Outfit] mb-1">Waiting Room</h1>
          <p className="text-indigo-300/70 text-sm">Share the room code to invite friends</p>
        </div>

        {/* Room code */}
        <div className="flex items-center justify-between gap-3 mb-8 p-4 bg-black/30 rounded-2xl border border-white/10">
          <div>
            <p className="text-xs text-indigo-300/50 uppercase tracking-widest mb-1">Room Code</p>
            <p className="text-2xl font-black tracking-widest text-white font-mono">{roomId}</p>
          </div>
          <button
            onClick={handleCopy}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-all border border-white/10"
          >
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>

        {/* Player list */}
        <div className="mb-8">
          <h2 className="text-sm font-bold text-indigo-300/70 uppercase tracking-widest mb-3 flex items-center justify-between">
            <span>Players ({Object.keys(players).length})</span>
            {sortedPlayers.some(([, p]) => p.wpm > 0) && (
              <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded-lg">Latest Results</span>
            )}
          </h2>
          <div className="space-y-2">
            {sortedPlayers.map(([id, p]) => (
              <div
                key={id}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                  id === mySessionId
                    ? 'bg-fuchsia-500/10 border-fuchsia-500/30'
                    : 'bg-white/5 border-white/5'
                }`}
              >
                {id === hostSessionId && (
                  <span title="Host" className="text-yellow-400 text-lg">👑</span>
                )}
                <span className="text-white font-medium" data-testid="player-name">{p.name}</span>
                {id === mySessionId && (
                  <span className="text-xs px-2 py-0.5 bg-fuchsia-500/30 text-fuchsia-200 rounded-full">You</span>
                )}
                
                {p.wpm > 0 && (
                  <div className="ml-auto flex gap-3 text-sm">
                    <span className="text-emerald-400 font-bold bg-emerald-400/10 px-2 py-1 rounded-md">{p.wpm} WPM</span>
                    <span className="text-cyan-400 bg-cyan-400/10 px-2 py-1 rounded-md">{p.accuracy}% ACC</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {isHost ? (
            <button
              onClick={startGame}
              className="w-full py-4 rounded-2xl text-lg font-bold text-white bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 hover:-translate-y-1 transition-all duration-300 shadow-lg shadow-emerald-500/20"
            >
              ▶ Start Game
            </button>
          ) : (
            <div className="text-center py-4 text-indigo-300/60 text-sm italic">
              Waiting for host to start the game…
            </div>
          )}

          <button
            onClick={disconnect}
            className="w-full py-3 rounded-2xl text-base font-medium text-white/70 bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 border border-white/10 hover:border-rose-500/30 transition-all duration-300"
          >
            Leave Room
          </button>
        </div>
      </div>
    </div>
  );
}
