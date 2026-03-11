'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAccount, useDisconnect } from 'wagmi';
import { useConnectModal } from '@rainbow-me/rainbowkit';
import { useAuth } from '@/contexts/AuthContext';
import { useBalance } from '@/hooks/useBalance';
import { useGameHistory } from '@/hooks/useGameHistory';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import { useMatchmakingPersistence } from '@/hooks/useMatchmakingPersistence';
import { transformGameHistory } from '@/lib/utils/gameTransform';
import { motion, AnimatePresence } from 'framer-motion';
import { CreateGameModal } from '@/components/game/CreateGameModal';
import { HeroCTA } from '@/components/dashboard/HeroCTA';
import { StatsOverviewCard } from '@/components/dashboard/StatsOverviewCard';
import { GameHistoryCard } from '@/components/dashboard/GameHistoryCard';
import { LeaderboardCard } from '@/components/dashboard/LeaderboardCard';
import { Swords, Trophy, ChessKing } from '@/components/icons';
import { gameApi } from '@/lib/api/game';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const [isMounted, setIsMounted] = useState(false);

  // Wait for client-side mount to avoid WagmiProvider SSR issues
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Show loading screen until mounted to prevent WagmiProvider errors
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <ChessKing className="w-16 h-16 text-gold-accent animate-pulse" size={64} />
          <p className="text-white-primary text-xl">Loading...</p>
        </div>
      </div>
    );
  }

  return <DashboardPageContent />;
}

function DashboardPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const { openConnectModal } = useConnectModal();
  const { user, isLoading: authLoading, logout } = useAuth();
  const { backend, escrow, wallet, isLoading: balanceLoading } = useBalance();
  const [showCreateGame, setShowCreateGame] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [matchmakingAutoOpen, setMatchmakingAutoOpen] = useState<{
    entryFee: number;
    timeControl: string;
  } | null>(null);
  const { data: historyData, isLoading: historyLoading } = useGameHistory(1, 5, !!user);
  const { data: leaderboardData, isLoading: leaderboardLoading } = useLeaderboard();
  const { shouldReopen, matchmakingParams, isLoading: matchmakingLoading } = useMatchmakingPersistence();

  // Auto-open create game modal when redirected from Play Again
  useEffect(() => {
    if (searchParams.get('createGame') === 'true') {
      setShowCreateGame(true);
      router.replace('/dashboard', { scroll: false });
    }
  }, [searchParams, router]);

  // Auto-open matchmaking modal if user was in queue before page reload
  useEffect(() => {
    if (!matchmakingLoading && shouldReopen && matchmakingParams) {
      console.log('Reopening matchmaking modal with params:', matchmakingParams);
      setMatchmakingAutoOpen(matchmakingParams);
      setShowCreateGame(true);
    }
  }, [matchmakingLoading, shouldReopen, matchmakingParams]);

  const handleWalletConnect = () => {
    if (openConnectModal) {
      openConnectModal();
    }
  };

  // Redirect to homepage if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [authLoading, user, router]);

  // Check for active game and redirect if found
  useEffect(() => {
    if (!authLoading && user) {
      const checkActiveGame = async () => {
        try {
          const activeGames = await gameApi.getUserActiveGames();
          if (activeGames && activeGames.length > 0) {
            const activeGame = activeGames[0];

            // Check if this game was recently completed (within last 10 seconds)
            // This prevents redirect loop when user just finished a game
            const recentlyCompletedGameId = localStorage.getItem('recentlyCompletedGame');
            const recentlyCompletedTime = localStorage.getItem('recentlyCompletedTime');

            if (recentlyCompletedGameId === activeGame.id && recentlyCompletedTime) {
              const timeSince = Date.now() - parseInt(recentlyCompletedTime);
              if (timeSince < 10000) {
                // 10 seconds cooldown
                console.log(`[Dashboard] Skipping redirect to recently completed game ${activeGame.id}`);
                return;
              } else {
                // Clean up expired entries
                localStorage.removeItem('recentlyCompletedGame');
                localStorage.removeItem('recentlyCompletedTime');
              }
            }

            console.log('[Dashboard] Active game found, redirecting to:', activeGame.id);
            router.push(`/game/${activeGame.id}`);
          }
        } catch (error) {
          console.error('[Dashboard] Failed to check active games:', error);
        }
      };
      checkActiveGame();
    }
  }, [authLoading, user, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-black-primary flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <ChessKing className="w-16 h-16 text-gold-accent animate-pulse" size={64} />
          <p className="text-white-primary text-xl">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Mock data - will be replaced with real data from API
  const totalGames = 0;
  const wins = 0;
  const losses = 0;
  const draws = 0;
  const winRate = totalGames > 0 ? ((wins / totalGames) * 100).toFixed(1) : '0.0';

  // Transform game history for dashboard display
  const recentGames = historyData?.games && user?.id
    ? transformGameHistory(historyData.games, user.id)
    : [];

  // Transform leaderboard data and highlight current user
  const leaderboardPlayers = leaderboardData?.players.map((player) => ({
    ...player,
    isCurrentUser: player.id === user?.id,
  })) || [];

  // Find current user's rank if they're not in top 10
  const currentUserRank = leaderboardData?.players.find(
    (player) => player.id === user?.id
  )?.rank;

  // Format USDC balance - remove trailing zeros
  const formatUSDC = (value: string) => {
    const num = parseFloat(value || '0');
    return num % 1 === 0 ? num.toString() : num.toFixed(2);
  };

  return (
    <div className="min-h-screen bg-black-primary">
      {/* Header */}
      <header className="bg-zinc-900 border-b border-white-20 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ChessKing className="w-8 h-8 text-gold-accent" size={32} />
              <h1 className="text-xl sm:text-2xl font-bold text-white-primary">
                Checkmate Arena
              </h1>
            </div>
            <div className="flex items-center gap-4">
              {/* Admin Panel Button - Only visible to admins */}
              {user.role === 'ADMIN' && (
                <button
                  onClick={() => router.push('/admin')}
                  className="px-4 py-2 text-sm bg-gold-accent text-black-primary hover:bg-gold-accent/90 font-semibold transition-all border border-gold-accent rounded-lg flex items-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                  </svg>
                  Admin Panel
                </button>
              )}

              {/* Free Games Badge */}
              {user.freeGamesRemaining > 0 && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gold-accent/10 border border-gold-accent rounded-lg">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gold-accent">
                    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .962 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.582a.5.5 0 0 1 0 .962L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.962 0z"></path>
                  </svg>
                  <span className="text-sm font-semibold text-gold-accent">
                    {user.freeGamesRemaining} Free Games
                  </span>
                </div>
              )}

              {/* Username Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-white-primary hover:text-gold-accent transition-colors border border-white-20 rounded-lg hover:border-gold-accent/50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                  <span className="hidden sm:inline font-semibold">{user.username}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${showUserMenu ? 'rotate-180' : ''}`}>
                    <path d="m6 9 6 6 6-6"></path>
                  </svg>
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <>
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowUserMenu(false)}
                        className="fixed inset-0 z-40"
                      />
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 top-full mt-2 w-48 bg-zinc-900 border border-zinc-700 rounded-lg shadow-2xl z-50 overflow-hidden"
                      >
                        <button
                          onClick={() => {
                            router.push('/profile');
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-3 text-left text-sm text-white-primary hover:bg-zinc-800 transition-colors flex items-center gap-3 border-b border-zinc-700"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white-60">
                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
                            <circle cx="12" cy="7" r="4"></circle>
                          </svg>
                          Profile
                        </button>
                        <button
                          onClick={() => {
                            disconnect();
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-3 text-left text-sm text-white-primary hover:bg-zinc-800 transition-colors flex items-center gap-3 border-b border-zinc-700"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-white-60">
                            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                            <path d="m9 21 1.5-1.5L12 21l1.5-1.5L15 21"></path>
                            <line x1="1" y1="1" x2="23" y2="23"></line>
                          </svg>
                          Disconnect Wallet
                        </button>
                        <button
                          onClick={() => {
                            logout();
                            setShowUserMenu(false);
                          }}
                          className="w-full px-4 py-3 text-left text-sm text-red-400 hover:bg-zinc-800 transition-colors flex items-center gap-3"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                            <polyline points="16 17 21 12 16 7"></polyline>
                            <line x1="21" y1="12" x2="9" y2="12"></line>
                          </svg>
                          Log Out
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Hero CTA - Responsive Mobile (Figma) + Desktop (Custom) */}
        <HeroCTA
          username={user.username}
          usdcBalance={formatUSDC(wallet.usdc)}
          escrowBalance={formatUSDC(escrow.usdc)}
          isConnected={isConnected}
          address={address}
          onFindGame={() => setShowCreateGame(true)}
          onConnectWallet={handleWalletConnect}
        />

        {/* Stats Overview Grid - Only show if user has played games */}
        {totalGames > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatsOverviewCard
              icon={<Swords className="w-6 h-6" />}
              label="Total Games"
              value={totalGames}
              delay={0.1}
            />
            <StatsOverviewCard
              icon={<Trophy className="w-6 h-6" />}
              label="Win/Loss/Draw"
              value={`${wins}/${losses}/${draws}`}
              valueColor={
                wins > losses
                  ? 'text-green-500'
                  : wins < losses
                  ? 'text-red-500'
                  : 'text-white-primary'
              }
              delay={0.2}
            />
          </div>
        )}

        {/* Game History & Leaderboard Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <GameHistoryCard games={recentGames} loading={historyLoading} />
          <LeaderboardCard
            players={leaderboardPlayers}
            currentUserRank={currentUserRank && currentUserRank > 10 ? currentUserRank : undefined}
            loading={leaderboardLoading}
          />
        </div>
      </main>

      {/* Create Game Modal */}
      <CreateGameModal
        isOpen={showCreateGame}
        onClose={() => {
          setShowCreateGame(false);
          setMatchmakingAutoOpen(null);
        }}
        onRequestWalletConnect={handleWalletConnect}
        matchmakingAutoOpen={matchmakingAutoOpen}
      />
    </div>
  );
}
