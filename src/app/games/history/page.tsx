'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Trophy,
  Filter,
  ChevronLeft,
  ChevronRight,
  Crown,
  Swords,
} from 'lucide-react';
import { gameApi } from '@/lib/api/game';
import { authApi } from '@/lib/api/auth';

export const dynamic = 'force-dynamic';

type FilterType = 'ALL' | 'WIN' | 'LOSS' | 'DRAW';

export default function GameHistoryPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [filter, setFilter] = useState<FilterType>('ALL');
  const pageSize = 10;

  // Fetch current user to get their ID
  const { data: currentUser } = useQuery({
    queryKey: ['user'],
    queryFn: authApi.getCurrentUser,
  });

  // Fetch game history
  const { data: historyData, isLoading } = useQuery({
    queryKey: ['game-history', currentPage, pageSize],
    queryFn: () => gameApi.getUserGameHistory(currentPage, pageSize),
    enabled: !!currentUser,
  });

  const games = historyData?.games || [];
  const totalGames = historyData?.total || 0;
  const totalPages = Math.ceil(totalGames / pageSize);

  // Filter games based on selected filter
  const filteredGames = games.filter((game) => {
    if (filter === 'ALL') return true;

    if (!currentUser) return true;

    const isWhite = game.whitePlayer?.id === currentUser.id;
    const isBlack = game.blackPlayer?.id === currentUser.id;

    if (filter === 'WIN') {
      return (
        (isWhite && game.result === 'WHITE_WIN') ||
        (isBlack && game.result === 'BLACK_WIN')
      );
    }

    if (filter === 'LOSS') {
      return (
        (isWhite && game.result === 'BLACK_WIN') ||
        (isBlack && game.result === 'WHITE_WIN')
      );
    }

    if (filter === 'DRAW') {
      return game.result === 'DRAW' || game.result === 'STALEMATE';
    }

    return true;
  });

  const getResultBadge = (game: any) => {
    if (!currentUser) return null;

    const isWhite = game.whitePlayer?.id === currentUser.id;
    const isBlack = game.blackPlayer?.id === currentUser.id;

    let result = '';
    let color = '';

    if (
      (isWhite && game.result === 'WHITE_WIN') ||
      (isBlack && game.result === 'BLACK_WIN')
    ) {
      result = 'WIN';
      color = 'bg-green-500/20 text-green-400 border-green-500/30';
    } else if (
      (isWhite && game.result === 'BLACK_WIN') ||
      (isBlack && game.result === 'WHITE_WIN')
    ) {
      result = 'LOSS';
      color = 'bg-red-500/20 text-red-400 border-red-500/30';
    } else if (game.result === 'DRAW' || game.result === 'STALEMATE') {
      result = 'DRAW';
      color = 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
    } else {
      result = game.result || 'ONGOING';
      color = 'bg-zinc-700 text-white-60 border-zinc-600';
    }

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold border ${color}`}
      >
        {result}
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white-60">Loading game history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black-primary">
      {/* Header */}
      <div className="bg-gradient-to-b from-zinc-900 to-black-primary border-b border-white-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.push('/profile')}
              className="flex items-center gap-2 text-white-60 hover:text-white-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Profile</span>
            </button>

            <div className="flex items-center gap-3">
              <Trophy className="w-6 h-6 text-gold-accent" />
              <h1 className="text-2xl font-bold text-white-primary">
                Match History
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Filter Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex items-center gap-4 p-4 bg-zinc-900 rounded-xl border border-white-10">
            <Filter className="w-5 h-5 text-white-60" />
            <div className="flex gap-2 flex-wrap">
              {(['ALL', 'WIN', 'LOSS', 'DRAW'] as FilterType[]).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    filter === f
                      ? 'bg-gold-accent text-black-primary'
                      : 'bg-zinc-800 text-white-60 hover:bg-zinc-700'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
            <div className="ml-auto text-sm text-white-60">
              {filteredGames.length} {filteredGames.length === 1 ? 'game' : 'games'}
            </div>
          </div>
        </motion.div>

        {/* Games List */}
        {filteredGames.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-center py-16 px-6 rounded-xl border border-white-10 bg-zinc-900/50"
          >
            <Swords className="w-16 h-16 text-white-20 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white-primary mb-2">
              No Games Found
            </h3>
            <p className="text-white-60 text-sm">
              {filter === 'ALL'
                ? 'Start playing to see your match history!'
                : `No ${filter.toLowerCase()} games yet.`}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filteredGames.map((game, index) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                className="bg-zinc-900 rounded-xl p-6 border border-white-10 hover:border-gold-accent/30 transition-all cursor-pointer"
                onClick={() => router.push(`/game/${game.id}`)}
              >
                <div className="flex items-center justify-between gap-4">
                  {/* Game Info */}
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gold-accent to-yellow-600 flex items-center justify-center">
                      <Crown className="w-6 h-6 text-black-primary" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-white-primary">
                          vs {game.whitePlayer?.id === currentUser?.id
                            ? game.blackPlayer?.username
                            : game.whitePlayer?.username}
                        </span>
                        {game.mode === 'PAID' && (
                          <span className="px-2 py-0.5 bg-gold-accent/20 text-gold-accent text-xs font-semibold rounded">
                            ${game.entryFee}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-white-60">
                        <span>
                          {game.startedAt ? new Date(game.startedAt).toLocaleDateString() : 'N/A'}
                        </span>
                        <span>•</span>
                        <span>{game.timeControl}</span>
                        <span>•</span>
                        <span className="capitalize">{game.mode.toLowerCase()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Result Badge */}
                  <div>{getResultBadge(game)}</div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-8 flex items-center justify-center gap-2"
          >
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg bg-zinc-800 text-white-primary hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    currentPage === page
                      ? 'bg-gold-accent text-black-primary'
                      : 'bg-zinc-800 text-white-60 hover:bg-zinc-700'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg bg-zinc-800 text-white-primary hover:bg-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
