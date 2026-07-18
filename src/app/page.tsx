'use client';

import { useGameStore } from '@/store/useGameStore';
import LobbyScreen from '@/components/LobbyScreen';
import WaitingRoom from '@/components/WaitingRoom';
import RaceScreen from '@/components/RaceScreen';
import CountDownScreen from '@/components/CountDownScreen';

export default function Home() {
  const phase = useGameStore((s) => s.phase);

  return (
    <main className="min-h-screen bg-black font-sans text-white">
      {phase === 'idle' && <LobbyScreen />}
      {phase === 'waiting' && <WaitingRoom />}
      {phase === 'starting' && <CountDownScreen />}
      {phase === 'playing' && <RaceScreen />}
    </main>
  );
}
