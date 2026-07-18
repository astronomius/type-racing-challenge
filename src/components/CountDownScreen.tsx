'use client'

import { useGameStore } from "@/store/useGameStore";
import { useEffect, useRef, useState } from "react";

export default function CountDownScreen() {

    const [secondsLeft, setSecondsLeft] = useState<number>(5);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const startGame = useGameStore((s) => s.startGame)

    useEffect(() => {
        // Tick down every 1000 milliseconds
        timerRef.current = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    if (timerRef.current) clearInterval(timerRef.current)
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        // Clean up memory leaks if user navigates away mid-countdown
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    useEffect(() => {
        console.log("seconds", secondsLeft)
    }, [secondsLeft])

    const isReadyToPlay = secondsLeft === 0;

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black overflow-hidden relative">

            {/* Dynamic Display Logic */}
            {isReadyToPlay ? (
                <div>
                    <span
                        className="w-full py-3.5 px-8 rounded-xl font-bold bg-slate-900/40 text-slate-500 border border-slate-800 text-s tracking-wide"
                    >
                        Initializing Game...
                    </span>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* The Big Ticking Visual Timer */}
                    <div className="flex justify-center items-center mx-auto w-36 h-36 rounded-full bg-slate-900/80 border-2 border-cyan-500/30 shadow-2xl backdrop-blur-sm">
                        <span className="text-6xl font-black text-cyan-400 tabular-nums tracking-tighter transition-all duration-300 transform scale-110">
                            {secondsLeft}
                        </span>
                    </div>
                </div>
            )}
        </div>
    )
}