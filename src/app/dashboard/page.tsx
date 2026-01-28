'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi, UserResponse } from '@/lib/api/auth';
import { motion } from 'framer-motion';
import { CreateGameModal } from '@/components/game/CreateGameModal';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateGame, setShowCreateGame] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/login');
          return;
        }

        const userData = await authApi.getCurrentUser();
        setUser(userData);
      } catch (error) {
        console.error('Failed to fetch user:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const totalGames = 0; // Will be calculated from game history later
  const wins = 0;
  const losses = 0;
  const draws = 0;
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : '0.0';

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-white">Checkmate Arena</h1>
            <button
              onClick={() => authApi.logout()}
              className="px-4 py-2 text-sm text-gray-400 hover:text-white transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-zinc-900 to-zinc-950 rounded-2xl p-6 border border-zinc-800 mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-2xl font-bold">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{user.username}</h2>
              <p className="text-gray-400">{user.email}</p>
              <p className="text-sm text-gray-500">
                Member since {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8"
        >
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
            <p className="text-gray-400 text-sm mb-1">Total Games</p>
            <p className="text-2xl font-bold text-white">{totalGames}</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
            <p className="text-gray-400 text-sm mb-1">Wins</p>
            <p className="text-2xl font-bold text-green-500">{wins}</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
            <p className="text-gray-400 text-sm mb-1">Losses</p>
            <p className="text-2xl font-bold text-red-500">{losses}</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
            <p className="text-gray-400 text-sm mb-1">Draws</p>
            <p className="text-2xl font-bold text-yellow-500">{draws}</p>
          </div>
          <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
            <p className="text-gray-400 text-sm mb-1">Win Rate</p>
            <p className="text-2xl font-bold text-purple-500">{winRate}%</p>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 mb-8"
        >
          <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => setShowCreateGame(true)}
              className="px-6 py-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity"
            >
              Create New Game
            </button>
            <button className="px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed" disabled>
              Join Random Match
            </button>
            <button className="px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed" disabled>
              Deposit Funds
            </button>
            <button className="px-6 py-4 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed" disabled>
              Withdraw Funds
            </button>
          </div>
          <div className="mt-4 space-y-1 text-center">
            <p className="text-sm text-gray-500">
              Matchmaking coming soon
            </p>
            <p className="text-sm text-gray-500">
              Crypto wallet features coming in Module 4
            </p>
          </div>
        </motion.div>

        {/* Create Game Modal */}
        <CreateGameModal
          isOpen={showCreateGame}
          onClose={() => setShowCreateGame(false)}
        />

        {/* Game History */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800 mb-8"
        >
          <h3 className="text-xl font-bold text-white mb-4">Recent Games</h3>
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-zinc-800 flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <p className="text-gray-400 mb-2">No games played yet</p>
            <p className="text-sm text-gray-500">Start your first game to see your match history here</p>
          </div>
        </motion.div>

        {/* Leaderboard Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-zinc-900 rounded-2xl p-6 border border-zinc-800"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Top Players</h3>
            <button className="text-sm text-purple-400 hover:text-purple-300 transition-colors">
              View All
            </button>
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((rank) => {
              const winRateValue = 95 - (rank - 1) * 5;
              return (
                <div
                  key={rank}
                  className="flex items-center justify-between p-3 bg-zinc-800 rounded-lg border border-zinc-700"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      rank === 1 ? 'bg-yellow-500 text-black' :
                      rank === 2 ? 'bg-gray-400 text-black' :
                      rank === 3 ? 'bg-orange-600 text-white' :
                      'bg-zinc-700 text-gray-400'
                    }`}>
                      {rank}
                    </div>
                    <div>
                      <p className="text-white font-semibold">player{rank}</p>
                      <p className="text-xs text-gray-500">{100 - rank} games</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold">{winRateValue}%</p>
                    <p className="text-xs text-gray-500">Win Rate</p>
                  </div>
                </div>
              );
            })}
            <div className="text-center pt-4 border-t border-zinc-800">
              <p className="text-sm text-gray-500">
                Your rank: <span className="text-white font-semibold">Unranked</span>
              </p>
              <p className="text-xs text-gray-600 mt-1">Play games to get ranked</p>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
