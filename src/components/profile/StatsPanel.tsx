'use client';

import { motion } from 'framer-motion';
import { Trophy, Target, TrendingUp, Flame, Award, BarChart3 } from 'lucide-react';

interface StatsPanelProps {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  eloRating: number;
  currentStreak: number;
  longestStreak: number;
}

export function StatsPanel({
  totalGames,
  wins,
  losses,
  draws,
  winRate,
  eloRating,
  currentStreak,
  longestStreak,
}: StatsPanelProps) {
  const stats = [
    {
      icon: <BarChart3 className="w-6 h-6" />,
      label: 'Total Games',
      value: totalGames,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/20',
    },
    {
      icon: <Trophy className="w-6 h-6" />,
      label: 'Wins',
      value: wins,
      color: 'text-green-400',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/20',
    },
    {
      icon: <Target className="w-6 h-6" />,
      label: 'Losses',
      value: losses,
      color: 'text-red-400',
      bgColor: 'bg-red-500/10',
      borderColor: 'border-red-500/20',
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      label: 'Draws',
      value: draws,
      color: 'text-yellow-400',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/20',
    },
    {
      icon: <Award className="w-6 h-6" />,
      label: 'Win Rate',
      value: `${winRate.toFixed(1)}%`,
      color: 'text-purple-400',
      bgColor: 'bg-purple-500/10',
      borderColor: 'border-purple-500/20',
    },
    {
      icon: <Flame className="w-6 h-6" />,
      label: 'Current Streak',
      value: currentStreak,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10',
      borderColor: 'border-orange-500/20',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.4 }}
            whileHover={{ scale: 1.05 }}
            className={`p-6 rounded-xl border ${stat.bgColor} ${stat.borderColor} backdrop-blur-sm transition-all hover:shadow-lg`}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className={stat.color}>{stat.icon}</div>
              <p className="text-xs text-white-60 font-medium uppercase tracking-wide">
                {stat.label}
              </p>
            </div>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </motion.div>
        ))}
      </div>

      {/* ELO Rating Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.4 }}
        className="p-6 rounded-xl border border-gold-accent/30 bg-gradient-to-br from-gold-accent/5 to-gold-accent/10 backdrop-blur-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white-60 font-medium uppercase tracking-wide mb-2">
              ELO Rating
            </p>
            <p className="text-5xl font-bold text-gold-accent">{eloRating}</p>
          </div>
          <div className="text-gold-accent">
            <Award className="w-16 h-16 opacity-50" />
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4">
          <div className="flex justify-between text-xs text-white-60 mb-2">
            <span>Beginner (0)</span>
            <span>Expert (2000)</span>
          </div>
          <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((eloRating / 2000) * 100, 100)}%` }}
              transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-gold-accent to-yellow-500 rounded-full"
            />
          </div>
        </div>
      </motion.div>

      {/* Longest Streak Card */}
      {longestStreak > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.4 }}
          className="p-6 rounded-xl border border-orange-500/30 bg-gradient-to-br from-orange-500/5 to-orange-500/10 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <div className="text-orange-400">
              <Flame className="w-8 h-8" />
            </div>
            <div>
              <p className="text-sm text-white-60 font-medium uppercase tracking-wide">
                Longest Win Streak
              </p>
              <p className="text-3xl font-bold text-orange-400">{longestStreak} games</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Empty State */}
      {totalGames === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center py-12 px-6 rounded-xl border border-white-10 bg-zinc-900/50"
        >
          <BarChart3 className="w-16 h-16 text-white-20 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white-primary mb-2">
            No Games Played Yet
          </h3>
          <p className="text-white-60 text-sm">
            Start playing to see your stats and climb the rankings!
          </p>
        </motion.div>
      )}
    </div>
  );
}
