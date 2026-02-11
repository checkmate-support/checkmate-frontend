'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Wallet,
  Settings,
  ArrowLeft,
  Trophy,
  Clock,
  TrendingUp,
} from 'lucide-react';
import { usersApi } from '@/lib/api/users';
import { gameApi } from '@/lib/api/game';
import { useBalance } from '@/hooks/useBalance';
import { transformGameHistory } from '@/lib/utils/gameTransform';
import { ProfileSettings } from '@/components/profile/ProfileSettings';
import { StatsPanel } from '@/components/profile/StatsPanel';
import { GameHistoryCard } from '@/components/dashboard/GameHistoryCard';

export const dynamic = 'force-dynamic';

export default function ProfilePage() {
  const router = useRouter();
  const [isMounted, setIsMounted] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Wait for client-side mount to avoid WagmiProvider SSR issues
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Show loading screen until mounted to prevent WagmiProvider errors
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white-60">Loading profile...</p>
        </div>
      </div>
    );
  }

  return <ProfilePageContent />;
}

function ProfilePageContent() {
  const router = useRouter();
  const [showSettings, setShowSettings] = useState(false);
  const { backend, escrow, isLoading: balanceLoading } = useBalance();

  // Fetch user profile
  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: usersApi.getProfile,
  });

  // Fetch user stats
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['user-stats'],
    queryFn: usersApi.getStats,
  });

  // Fetch recent game history
  const { data: gameHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['game-history', 1],
    queryFn: () => gameApi.getUserGameHistory(1, 5),
  });

  // Transform game history for dashboard display
  const recentGames = gameHistory?.games && profile?.id
    ? transformGameHistory(gameHistory.games, profile.id)
    : [];

  const isLoading = profileLoading || statsLoading || balanceLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold-accent border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white-60">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!profile || !stats) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="text-center">
          <p className="text-white-60">Failed to load profile</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="mt-4 px-4 py-2 bg-gold-accent text-black-primary rounded-lg"
          >
            Return to Dashboard
          </button>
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
              onClick={() => router.push('/dashboard')}
              className="flex items-center gap-2 text-white-60 hover:text-white-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Dashboard</span>
            </button>

            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white-primary rounded-lg transition-all"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-zinc-900 rounded-2xl p-8 border border-gold-accent/30 shadow-2xl"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-gold-accent to-yellow-600 flex items-center justify-center text-4xl font-bold text-black-primary">
                  {profile.avatar ? (
                    <img
                      src={profile.avatar}
                      alt={profile.username}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    profile.username.charAt(0).toUpperCase()
                  )}
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-zinc-900 rounded-full" />
              </div>

              {/* Profile Info */}
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-white-primary mb-2">
                  {profile.username}
                </h1>
                <div className="flex flex-wrap gap-4 text-sm text-white-60">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4" />
                    <span className="font-mono">
                      {profile.walletAddress
                        ? `${profile.walletAddress.slice(0, 6)}...${profile.walletAddress.slice(-4)}`
                        : 'No wallet connected'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-4 h-4" />
                    <span>ELO: {profile.eloRating}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>
                      Joined {new Date(profile.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Balance Cards */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="p-4 rounded-xl bg-zinc-800 border border-white-10">
                    <p className="text-xs text-white-60 mb-1">Wallet Balance</p>
                    <p className="text-xl font-bold text-white-primary">
                      {backend.usdc || '0.00'} USDC
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-zinc-800 border border-green-500/20">
                    <p className="text-xs text-white-60 mb-1">Escrow Balance</p>
                    <p className="text-xl font-bold text-green-400">
                      {escrow.usdc || '0.00'} USDC
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-3 gap-4 md:gap-6">
                <div className="text-center">
                  <p className="text-3xl font-bold text-green-400">{profile.wins}</p>
                  <p className="text-xs text-white-60 mt-1">Wins</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-red-400">{profile.losses}</p>
                  <p className="text-xs text-white-60 mt-1">Losses</p>
                </div>
                <div className="text-center">
                  <p className="text-3xl font-bold text-yellow-400">{profile.draws}</p>
                  <p className="text-xs text-white-60 mt-1">Draws</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Statistics Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-gold-accent" />
              <h2 className="text-2xl font-bold text-white-primary">
                Statistics
              </h2>
            </div>
            <StatsPanel
              totalGames={stats.totalGames}
              wins={stats.wins}
              losses={stats.losses}
              draws={stats.draws}
              winRate={stats.winRate}
              eloRating={stats.eloRating}
              currentStreak={stats.currentStreak}
              longestStreak={stats.longestStreak}
            />
          </motion.div>

          {/* Recent Match History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Trophy className="w-6 h-6 text-gold-accent" />
                <h2 className="text-2xl font-bold text-white-primary">
                  Recent Matches
                </h2>
              </div>
              <Link
                href="/games/history"
                className="text-gold-accent hover:text-gold-accent/80 text-sm font-semibold transition-colors"
              >
                View Full History →
              </Link>
            </div>
            <GameHistoryCard games={recentGames} loading={historyLoading} />
          </motion.div>
        </div>
      </div>

      {/* Settings Modal */}
      <ProfileSettings
        open={showSettings}
        onClose={() => setShowSettings(false)}
        currentUsername={profile.username}
        currentAvatar={profile.avatar}
      />
    </div>
  );
}
