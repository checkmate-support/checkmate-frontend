'use client';

import { useEffect, useState } from 'react';

interface TimerBarProps {
  time: number; // milliseconds
  maxTime: number; // milliseconds
  isActive: boolean;
  playerName: string;
  color: 'white' | 'black';
  position: 'top' | 'bottom';
}

export function TimerBar({ time, maxTime, isActive, playerName, color, position }: TimerBarProps) {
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

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const percentage = (displayTime / maxTime) * 100;
  const isLowTime = displayTime < 10000; // Less than 10 seconds
  const isCriticalTime = displayTime < 5000; // Less than 5 seconds

  const barColor = isCriticalTime
    ? 'bg-red-500'
    : isLowTime
      ? 'bg-yellow-500'
      : color === 'white'
        ? 'bg-gray-200'
        : 'bg-gray-800';

  return (
    <div
      className={`h-12 bg-zinc-800/50 flex items-center px-4 ${
        position === 'top' ? 'border-b' : 'border-t'
      } border-zinc-700`}
    >
      {position === 'bottom' && (
        <div
          className={`font-mono text-lg font-bold mr-3 ${
            isActive ? 'text-white' : 'text-gray-500'
          } ${isCriticalTime && isActive ? 'text-red-500 animate-pulse' : ''}`}
        >
          {formatTime(displayTime)}
        </div>
      )}

      <div className="flex-1 h-2 bg-zinc-700 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {position === 'top' && (
        <div
          className={`font-mono text-lg font-bold ml-3 ${
            isActive ? 'text-white' : 'text-gray-500'
          } ${isCriticalTime && isActive ? 'text-red-500 animate-pulse' : ''}`}
        >
          {formatTime(displayTime)}
        </div>
      )}
    </div>
  );
}
