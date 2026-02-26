'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Settings, ArrowLeft } from 'lucide-react';
import { usersApi } from '@/lib/api/users';
import { gameApi } from '@/lib/api/game';
import { useBalance } from '@/hooks/useBalance';
import { transformGameHistory } from '@/lib/utils/gameTransform';
import { ProfileSettings } from '@/components/profile/ProfileSettings';
import { StatsPanel } from '@/components/profile/StatsPanel';
import { GameHistoryCard } from '@/components/dashboard/GameHistoryCard';
import { ChessKing } from '@/components/icons';

export const dynamic = 'force-dynamic';

export default function ProfilePage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: usersApi.getProfile,
  });

  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['user-stats'],
    queryFn: usersApi.getStats,
  });

  const { data: gameHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['game-history', 1],
    queryFn: () => gameApi.getUserGameHistory(1, 5),
  });

  const recentGames = gameHistory?.games && profile?.id
    ? transformGameHistory(gameHistory.games, profile.id)
    : [];

  const isLoading = profileLoading || statsLoading || balanceLoading;

  const formatUSDC = (value: string) => {
    const num = parseFloat(value || '0');
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  };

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

  const memberSince = new Date(profile.createdAt).getFullYear();
  const totalGames = stats.totalGames;
  const winRate = stats.winRate;

  return (
    <div className="min-h-screen bg-black-primary">
      {/* ===== MOBILE LAYOUT (< md) ===== */}
      <div className="md:hidden max-w-md mx-auto px-4 py-6 flex flex-col gap-[18px]">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <button onClick={() => router.push('/dashboard')} className="text-white-60 hover:text-white-primary transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <ChessKing className="w-9 h-9 text-gold-accent" size={36} />
          <button onClick={() => setShowSettings(true)} className="text-white-60 hover:text-white-primary transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Header Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-black border border-gold-accent rounded-xl p-5 flex flex-col gap-2"
        >
          <div className="flex items-center gap-1">
            <ProfileAvatar avatar={profile.avatar} username={profile.username} size="sm" />
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-semibold text-white leading-6">{profile.username}</h2>
              <div className="flex flex-wrap gap-x-1 gap-y-1 items-center mt-1">
                <MetaItem icon="wallet" text={profile.walletAddress ? `${profile.walletAddress.slice(0, 6)}...${profile.walletAddress.slice(-4)}` : 'Wallet not connected'} />
                <MetaItem icon="trophy" text={`Win Rate: ${winRate.toFixed(1)}%`} />
                <MetaItem icon="clock" text={`Member since: ${memberSince}`} />
              </div>
            </div>
          </div>
          <div className="flex gap-2 mt-1">
            <BalanceBadge label="Balance:" value={formatUSDC(backend.usdc)} />
            <BalanceBadge label="Escrow Balance:" value={formatUSDC(escrow.usdc)} />
          </div>
          <div className="flex items-start justify-center gap-2 mt-1 text-center">
            <WLDStat value={profile.wins} label="Wins" color="text-[#0ED41B]" />
            <WLDStat value={profile.losses} label="Loss" color="text-[#D40E0E]" />
            <WLDStat value={profile.draws} label="Draws" color="text-gold-accent" />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
          <StatsPanel totalGames={totalGames} wins={stats.wins} losses={stats.losses} draws={stats.draws} winRate={winRate} currentStreak={stats.currentStreak} longestStreak={stats.longestStreak} />
        </motion.div>

        {recentGames.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.4 }}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-white tracking-tight">Recent Matches</h2>
              <Link href="/games/history" className="text-lg text-[#ECE6C5] hover:text-gold-accent transition-colors">View All</Link>
            </div>
            <GameHistoryCard games={recentGames} loading={historyLoading} hideHeader />
          </motion.div>
        )}
      </div>

      {/* ===== DESKTOP LAYOUT (>= md) ===== */}
      <div className="hidden md:block">
        {/* Hero Banner with gradient */}
        <div className="relative overflow-hidden">
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-b from-zinc-900 via-zinc-900/80 to-black-primary" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gold-accent/5 via-transparent to-transparent" />

          {/* Top Navigation */}
          <div className="relative border-b border-white-10">
            <div className="max-w-6xl mx-auto px-8 py-4 flex items-center justify-between">
              <button
                onClick={() => router.push('/dashboard')}
                className="flex items-center gap-2 text-white-60 hover:text-white-primary transition-colors text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </button>
              <ChessKing className="w-8 h-8 text-gold-accent" size={32} />
              <button
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-2 text-white-60 hover:text-white-primary transition-colors text-sm"
              >
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          </div>

          {/* Profile Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="relative max-w-6xl mx-auto px-8 pt-10 pb-12"
          >
            <div className="border border-gold-accent/30 rounded-2xl bg-black/40 backdrop-blur-sm p-8">
              <div className="flex items-start gap-8">
                <ProfileAvatar avatar={profile.avatar} username={profile.username} size="lg" />

                <div className="flex-1 min-w-0">
                  <h1 className="text-3xl font-bold text-white-primary mb-3">{profile.username}</h1>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm mb-6">
                    <MetaItem icon="wallet" text={profile.walletAddress ? `${profile.walletAddress.slice(0, 6)}...${profile.walletAddress.slice(-4)}` : 'Wallet not connected'} />
                    <MetaItem icon="trophy" text={`Win Rate: ${winRate.toFixed(1)}%`} />
                    <MetaItem icon="clock" text={`Member since: ${memberSince}`} />
                  </div>

                  <div className="flex items-center gap-4 flex-wrap">
                    <BalanceBadge label="Balance:" value={formatUSDC(backend.usdc)} />
                    <BalanceBadge label="Escrow:" value={formatUSDC(escrow.usdc)} />
                    <div className="h-10 w-px bg-white-10 mx-1" />
                    <div className="flex items-center gap-8">
                      <WLDStat value={profile.wins} label="Wins" color="text-[#0ED41B]" />
                      <WLDStat value={profile.losses} label="Losses" color="text-[#D40E0E]" />
                      <WLDStat value={profile.draws} label="Draws" color="text-gold-accent" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Content Grid */}
        <div className="max-w-6xl mx-auto px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
            {/* Left: Statistics */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}>
              <StatsPanel
                totalGames={totalGames}
                wins={stats.wins}
                losses={stats.losses}
                draws={stats.draws}
                winRate={winRate}
                currentStreak={stats.currentStreak}
                longestStreak={stats.longestStreak}
              />
            </motion.div>

            {/* Right: Recent Matches */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.4 }}>
              <div className="lg:sticky lg:top-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-2xl font-semibold text-white tracking-tight">Recent Matches</h2>
                  <Link href="/games/history" className="text-sm text-[#ECE6C5] hover:text-gold-accent transition-colors">View All</Link>
                </div>
                <GameHistoryCard games={recentGames} loading={historyLoading} hideHeader />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Settings Modal */}
      <ProfileSettings
        open={showSettings}
        onClose={() => setShowSettings(false)}
        currentUsername={profile.username}
        currentAvatar={profile.avatar}
        currentEmail={profile.email}
      />
    </div>
  );
}

/* ---- Shared sub-components ---- */

function ProfileAvatar({ avatar, username, size }: { avatar?: string | null; username: string; size: 'sm' | 'lg' }) {
  const sizeClasses = size === 'lg'
    ? 'w-24 h-24 text-4xl ring-4 ring-gold-accent/20'
    : 'w-10 h-10 text-base';

  return (
    <div className="relative shrink-0">
      <div className={`${sizeClasses} rounded-full bg-gradient-to-br from-gold-accent to-yellow-600 flex items-center justify-center font-bold text-black-primary overflow-hidden`}>
        {avatar ? (
          <img src={avatar} alt={username} className="w-full h-full object-cover" />
        ) : (
          username.charAt(0).toUpperCase()
        )}
      </div>
      {size === 'lg' && (
        <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-500 border-4 border-black-primary rounded-full" />
      )}
    </div>
  );
}

function MetaItem({ icon, text }: { icon: 'wallet' | 'trophy' | 'clock'; text: string }) {
  const icons = {
    wallet: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2.5" />
        <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
      </svg>
    ),
    trophy: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 9 7 12 7s5-3 7.5-3a2.5 2.5 0 0 1 0 5H18" />
        <path d="M18 15h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M6 15H4.5a2.5 2.5 0 0 1 0-5H6" />
        <line x1="6" x2="18" y1="9" y2="9" /><line x1="6" x2="18" y1="15" y2="15" />
        <line x1="10" x2="10" y1="15" y2="21" /><line x1="14" x2="14" y1="15" y2="21" />
        <line x1="8" x2="16" y1="21" y2="21" />
      </svg>
    ),
    clock: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  };
  return (
    <div className="flex items-center gap-1.5 text-[#666]">
      {icons[icon]}
      <span className="text-xs">{text}</span>
    </div>
  );
}

function BalanceBadge({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gold-accent/12 border border-gold-accent rounded-xl px-3 py-2 flex items-center gap-[6px]">
      <span className="text-xs text-white whitespace-nowrap">{label}</span>
      <div className="flex items-baseline gap-[2px]">
        <span className="text-xl font-semibold text-[#e0e0e0] tracking-tight">{value}</span>
        <span className="text-sm font-semibold text-white">USDC</span>
      </div>
    </div>
  );
}

function WLDStat({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="text-center">
      <p className="text-xl font-semibold text-[#e0e0e0] tracking-tight">{value}</p>
      <p className={`text-xs ${color}`}>{label}</p>
    </div>
  );
}
