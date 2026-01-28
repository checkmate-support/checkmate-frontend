'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface GameTimerProps {
  time: number; // milliseconds
  isActive: boolean;
  playerName: string;
  color: 'white' | 'black';
}

export function GameTimer({ time, isActive, playerName, color }: GameTimerProps) {
  const [displayTime, setDisplayTime] = useState(time);

  useEffect(() => {
    setDisplayTime(time);
  }, [time]);

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setDisplayTime((prev) => Math.max(0, prev - 100));
    }, 100);

    return () => clearInterval(interval);
  }, [isActive]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const isLowTime = displayTime < 30000; // Less than 30 seconds
  const isCritical = displayTime < 10000; // Less than 10 seconds

  return (
    <motion.div
      className={`
        flex items-center justify-between p-4 rounded-xl border-2
        ${isActive ? 'border-purple-500 bg-purple-500/10' : 'border-white/20 bg-white/5'}
        ${isCritical ? 'animate-pulse' : ''}
        backdrop-blur-sm
      `}
      animate={{
        scale: isActive ? 1.02 : 1,
      }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center gap-3">
        <div
          className={`
            w-4 h-4 rounded-full
            ${color === 'white' ? 'bg-white' : 'bg-zinc-800'}
            ${isActive ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-black' : ''}
          `}
        />
        <span className="text-white font-medium">{playerName}</span>
      </div>

      <div
        className={`
          text-2xl font-mono font-bold tabular-nums
          ${isCritical ? 'text-red-500' : isLowTime ? 'text-yellow-500' : 'text-white'}
        `}
      >
        {formatTime(displayTime)}
      </div>
    </motion.div>
  );
}
