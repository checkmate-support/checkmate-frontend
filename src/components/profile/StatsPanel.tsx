'use client';

import { motion } from 'framer-motion';
import { ChessKing } from '@/components/icons';

interface StatsPanelProps {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  currentStreak: number;
  longestStreak: number;
}

export function StatsPanel({
  totalGames,
  wins,
  losses,
  draws,
  winRate,
  currentStreak,
  longestStreak,
}: StatsPanelProps) {
  const stats = [
    { label: 'Total Games', value: totalGames },
    { label: 'Wins', value: wins },
    { label: 'Losses', value: losses },
    { label: 'Win Rate', value: `${winRate.toFixed(1)}%` },
    { label: 'Current Streak', value: currentStreak },
  ];

  const getWinRateTier = (rate: number) => {
    if (rate >= 70) return 'Expert';
    if (rate >= 50) return 'Intermediate';
    if (rate >= 30) return 'Beginner';
    return 'Beginner';
  };

  return (
    <div className="space-y-6">
      {/* Statistics Header */}
      <h2 className="text-2xl font-semibold text-white tracking-tight">
        Statistics
      </h2>

      {/* Stat Cards */}
      <div className="flex flex-col gap-2">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="bg-zinc-950 border border-zinc-800/80 rounded-xl overflow-hidden hover:border-zinc-700 transition-colors"
          >
            <div className="flex items-center justify-between px-6 py-5">
              <p className="text-sm font-semibold text-[#ececec]">
                {stat.label}
              </p>
              <p className="text-xl font-semibold text-[#e0e0e0] tracking-tight">
                {stat.value}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Win Rate Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="bg-black border border-gold-accent rounded-xl p-5"
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-1">
              <p className="text-sm text-white">WIN RATE</p>
              <p className="text-[30px] font-bold text-gold-accent leading-tight">
                {winRate.toFixed(1)}%
              </p>
            </div>
            <p className="text-lg text-[#666] pb-1">
              {getWinRateTier(winRate)} ({totalGames})
            </p>
          </div>
          <div className="w-full">
            <div className="h-2 bg-gold-accent rounded-xl overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(winRate, 100)}%` }}
                transition={{ delay: 0.5, duration: 1, ease: 'easeOut' }}
                className="h-full bg-[#ECE6C5] rounded-l-md"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Empty State */}
      {totalGames === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-black border border-gold-accent rounded-xl p-5 flex flex-col items-center justify-center gap-1"
        >
          <ChessKing className="w-9 h-9 text-gold-accent" size={36} />
          <p className="text-sm text-[#e5e7eb]">No Games Played Yet</p>
        </motion.div>
      )}
    </div>
  );
}
