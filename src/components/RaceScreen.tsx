'use client';

import { useEffect, useState, useRef } from 'react';
import { useGameStore } from '../store/useGameStore';

export default function RaceScreen() {
  const { sentence, endsAt, mySessionId, players, type, disconnect } = useGameStore();
  const [timeLeft, setTimeLeft] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const me = mySessionId ? players[mySessionId] : null;
  const serverTyped = me?.typed || "";
  const [localTyped, setLocalTyped] = useState("");

  // Sync local state with server state if server goes ahead or resets
  useEffect(() => {
    if (serverTyped.length < localTyped.length || serverTyped === "") {
      setLocalTyped(serverTyped);
    }
  }, [serverTyped]);

  const typed = localTyped.length > serverTyped.length ? localTyped : serverTyped;

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));
      setTimeLeft(remaining);
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (me?.finished) return;
    const val = e.target.value;
    // Don't allow typing past the sentence length + some buffer
    if (val.length <= sentence.length) {
      setLocalTyped(val);
      type(val);
    }
  };

  const getCharClass = (char: string, index: number) => {
    if (index >= typed.length) return "text-zinc-500"; // Untyped
    if (typed[index] === char) return "text-emerald-400 font-bold bg-emerald-400/10 rounded-sm"; // Correct
    return "text-rose-500 font-bold bg-rose-500/20 rounded-sm underline decoration-rose-500"; // Incorrect
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-black p-4 lg:p-8 font-[Inter]">
      {/* Top Header & Timer */}
      <div className="w-full max-w-5xl flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={disconnect}
            className="px-6 py-2 rounded-full bg-white/10 hover:bg-rose-500/80 text-white font-medium transition-all backdrop-blur-md shadow-lg flex items-center gap-2 border border-white/10 hover:border-rose-400/50"
          >
            Leave Game
          </button>
        </div>
        
        <div className="flex items-center gap-3 bg-white/5 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10 shadow-2xl">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
          <span className="text-xl font-bold text-cyan-50 font-mono">{timeLeft}s remaining</span>
        </div>
      </div>

      {/* Main Race Area */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Typing Area (Left Col - takes up 2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative group p-8 md:p-12 rounded-[2rem] bg-white/5 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_0_rgba(31,38,135,0.2)] transition-all duration-500 hover:bg-white/10">
            {/* Decorative glows */}
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-fuchsia-500/20 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-cyan-500/20 rounded-full blur-[80px] pointer-events-none" />
            
            <div 
              className="text-2xl md:text-3xl leading-relaxed font-medium tracking-wide break-words relative z-10 font-[Roboto]"
              onClick={() => inputRef.current?.focus()}
            >
              {sentence.split('').map((char, i) => (
                <span key={i} className={`transition-colors duration-150 ${getCharClass(char, i)}`}>
                  {char}
                </span>
              ))}
            </div>

            <input 
              ref={inputRef}
              type="text" 
              value={typed}
              onChange={handleChange}
              disabled={me?.finished || timeLeft === 0}
              className="absolute inset-0 w-full h-full opacity-0 cursor-text z-20"
              placeholder="Start typing..."
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
          </div>

          {/* Current Player Stats */}
          {me && (
            <div className="grid grid-cols-3 gap-4">
              <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md flex flex-col items-center justify-center">
                <span className="text-emerald-400/80 text-sm font-bold uppercase tracking-wider mb-1">WPM</span>
                <span className="text-4xl font-extrabold text-emerald-300">{me.wpm}</span>
              </div>
              <div className="p-6 rounded-3xl bg-cyan-500/10 border border-cyan-500/20 backdrop-blur-md flex flex-col items-center justify-center">
                <span className="text-cyan-400/80 text-sm font-bold uppercase tracking-wider mb-1">Accuracy</span>
                <span className="text-4xl font-extrabold text-cyan-300">{me.accuracy}%</span>
              </div>
              <div className="p-6 rounded-3xl bg-fuchsia-500/10 border border-fuchsia-500/20 backdrop-blur-md flex flex-col items-center justify-center">
                <span className="text-fuchsia-400/80 text-sm font-bold uppercase tracking-wider mb-1">Status</span>
                <span className={`text-2xl font-extrabold ${me.finished ? 'text-green-400' : 'text-fuchsia-300'}`}>
                  {me.finished ? 'Done!' : 'Racing'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Leaderboard (Right Col - takes up 1/3) */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-[2rem] bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl h-full">
            <h3 className="text-xl font-bold text-white/90 mb-6 flex items-center gap-3">
              <div className="w-2 h-6 bg-gradient-to-b from-fuchsia-500 to-indigo-500 rounded-full" />
              Live Leaderboard
            </h3>
            
            <div className="space-y-4">
              {Object.entries(players)
                .sort(([, a], [, b]) => b.wpm - a.wpm)
                .map(([id, p]) => (
                <div 
                  key={id} 
                  className={`relative overflow-hidden p-4 rounded-2xl flex items-center justify-between border transition-all duration-300 ${
                    id === mySessionId 
                      ? 'bg-gradient-to-r from-indigo-500/20 to-fuchsia-500/20 border-fuchsia-500/30 shadow-[0_0_15px_rgba(217,70,239,0.15)]' 
                      : 'bg-white/5 border-white/5 hover:bg-white/10'
                  }`}
                >
                  {/* Progress Bar Background */}
                  <div 
                    className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent pointer-events-none transition-all duration-300 ease-out" 
                    style={{ width: `${Math.min(100, (p.typed.length / sentence.length) * 100)}%` }} 
                  />
                  
                  <div className="relative z-10 flex flex-col">
                    <span className="font-bold text-white flex items-center gap-2">
                      {p.name}
                      {id === mySessionId && <span className="text-xs px-2 py-0.5 bg-fuchsia-500/30 text-fuchsia-200 rounded-full">You</span>}
                    </span>
                    <span className="text-sm text-white/50">{p.accuracy}% acc</span>
                  </div>
                  
                  <div className="relative z-10 flex flex-col items-end">
                    <span className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-br from-white to-white/50">
                      {p.wpm}
                    </span>
                    <span className="text-xs text-white/40 font-bold uppercase tracking-wider">WPM</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
