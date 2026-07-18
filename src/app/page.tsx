'use client';

import { useGameStore } from '@/store/useGameStore';
import JoinScreen from '@/components/JoinScreen';
import RaceScreen from '@/components/RaceScreen';

export default function Home() {
  const mySessionId = useGameStore((state) => state.mySessionId);

  return (
    <main className="min-h-screen bg-black font-sans text-white">
      {!mySessionId ? <JoinScreen /> : <RaceScreen />}
    </main>
  );
}
