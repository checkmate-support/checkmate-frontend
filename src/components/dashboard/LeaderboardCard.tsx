'use client';

import { motion } from 'framer-motion';
import { Trophy } from '@/components/icons';

interface LeaderboardPlayer {
  rank: number;
  username: string;
  winRate: number;
  totalGames: number;
  isCurrentUser?: boolean;
}

interface LeaderboardCardProps {
  players: LeaderboardPlayer[];
  currentUserRank?: number;
  loading?: boolean;
}

export function LeaderboardCard({ players, currentUserRank, loading }: LeaderboardCardProps) {
  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <div className="w-8 h-8 rounded-full bg-gold-accent text-black-primary font-bold flex items-center justify-center text-sm shadow-lg">
          1
        </div>
      );
    }
    if (rank === 2) {
      return (
        <div className="w-8 h-8 rounded-full bg-gray-300 text-black font-bold flex items-center justify-center text-sm shadow-lg">
          2
        </div>
      );
    }
    if (rank === 3) {
      return (
        <div className="w-8 h-8 rounded-full bg-orange-600 text-white font-bold flex items-center justify-center text-sm shadow-lg">
          3
        </div>
      );
    }
    return (
      <div className="w-8 h-8 rounded-full bg-white/10 text-white-60 font-semibold flex items-center justify-center text-sm">
        {rank}
      </div>
    );
  };

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
      >
        <h3 className="text-xl font-bold text-white-primary mb-6">Top Players</h3>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-14 bg-white/10 rounded-lg" />
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (players.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
      >
        <h3 className="text-xl font-bold text-white-primary mb-6">Top Players</h3>
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 mx-auto text-gold-accent/30 mb-4" />
          <p className="text-white-60 mb-2">No leaderboard data</p>
          <p className="text-sm text-white-40">
            Be the first to play and claim your spot!
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
    >
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-6 h-6 text-gold-accent" />
        <h3 className="text-xl font-bold text-white-primary">Top Players</h3>
      </div>

      <div className="space-y-2">
        {players.slice(0, 10).map((player, index) => (
          <motion.div
            key={player.rank}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * index, duration: 0.4 }}
            className={`flex items-center justify-between p-3 rounded-lg transition-all ${
              player.isCurrentUser
                ? 'bg-gold-accent/10 border border-gold-accent/30'
                : 'bg-white/5 hover:bg-white/10 border border-transparent'
            }`}
          >
            <div className="flex items-center gap-3 flex-1">
              {getRankBadge(player.rank)}
              <div className="flex-1">
                <p
                  className={`text-sm font-semibold ${
                    player.isCurrentUser ? 'text-gold-accent' : 'text-white-primary'
                  }`}
                >
                  {player.username}
                  {player.isCurrentUser && (
                    <span className="ml-2 text-xs text-gold-accent/70">(You)</span>
                  )}
                </p>
                <p className="text-xs text-white-60">
                  {player.totalGames} games played
                </p>
              </div>
            </div>

            <div className="text-right">
              <p
                className={`text-sm font-bold ${
                  player.winRate >= 70
                    ? 'text-green-500'
                    : player.winRate >= 50
                    ? 'text-gold-accent'
                    : 'text-white-primary'
                }`}
              >
                {player.winRate}%
              </p>
              <p className="text-xs text-white-60">Win Rate</p>
            </div>
          </motion.div>
        ))}
      </div>

      {currentUserRank && currentUserRank > 10 && (
        <div className="mt-4 pt-4 border-t border-white-20">
          <p className="text-sm text-white-60 text-center">
            Your Rank: <span className="text-gold-accent font-semibold">#{currentUserRank}</span>
          </p>
        </div>
      )}
    </motion.div>
  );
}
