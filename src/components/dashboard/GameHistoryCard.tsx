'use client';

import { motion } from 'framer-motion';
import { ChessKing, Trophy } from '@/components/icons';
import Link from 'next/link';

interface Game {
  id: string;
  opponent: string;
  result: 'WIN' | 'LOSS' | 'DRAW';
  date: Date | string;
  entryFee: number;
  prize?: number;
  freeGamesWinnerExemption?: boolean;
}

interface GameHistoryCardProps {
  games: Game[];
  loading?: boolean;
  hideHeader?: boolean;
}

export function GameHistoryCard({ games, loading, hideHeader }: GameHistoryCardProps) {
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
      >
        {!hideHeader && <h3 className="text-xl font-bold text-white-primary mb-6">Recent Matches</h3>}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-white/10 rounded-lg" />
            </div>
          ))}
        </div>
      </motion.div>
    );
  }

  if (games.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
      >
        {!hideHeader && <h3 className="text-xl font-bold text-white-primary mb-6">Recent Matches</h3>}
        <div className="text-center py-12">
          <ChessKing className="w-16 h-16 mx-auto text-gold-accent/30 mb-4" size={64} />
          <p className="text-white-60 mb-2">No games played yet</p>
          <p className="text-sm text-white-40">
            Your recent matches will appear here after you complete your first game
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
    >
      {!hideHeader && (
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white-primary">Recent Matches</h3>
          <Link
            href="/games/history"
            className="text-sm text-gold-accent hover:text-gold-accent/80 font-medium transition-colors"
          >
            View All →
          </Link>
        </div>
      )}

      <div className="space-y-3">
        {games.slice(0, 5).map((game, index) => (
          <motion.div
            key={game.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * index, duration: 0.4 }}
            className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-lg transition-all border border-white/10 hover:border-gold-accent/30"
          >
            <div className="flex items-center gap-3 flex-1">
              <div
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  game.result === 'WIN'
                    ? 'bg-green-500/20 text-green-500'
                    : game.result === 'LOSS'
                    ? 'bg-red-500/20 text-red-500'
                    : 'bg-yellow-500/20 text-yellow-500'
                }`}
              >
                {game.result}
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white-primary">
                  vs {game.opponent}
                </p>
                <p className="text-xs text-white-60">
                  {new Date(game.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="text-right">
              {game.result === 'WIN' && game.prize && (
                <div className="flex flex-col items-end gap-0.5">
                  <div className="flex items-center gap-1 text-gold-accent font-bold text-sm">
                    <Trophy className="w-4 h-4" />
                    <span>+${game.prize}</span>
                  </div>
                  {game.freeGamesWinnerExemption && (
                    <span className="text-[10px] font-semibold text-gold-accent/80 tracking-wide">
                      NO FEE
                    </span>
                  )}
                </div>
              )}
              {game.entryFee > 0 && (
                <p className="text-xs text-white-60">
                  Entry: ${game.entryFee}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
