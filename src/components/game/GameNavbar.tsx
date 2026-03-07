'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GameNavbarProps {
  playerName: string;
  playerAvatar?: string;
  playerWins: number;
  playerLosses: number;
  opponentTime: number;
  onMenuClick?: () => void;
  gameType: 'PVP' | 'COMPUTER';
  gameMode?: 'FREE' | 'PAID';
  entryFee?: number;
}

export function GameNavbar({
  playerName,
  playerAvatar,
  playerWins,
  playerLosses,
  opponentTime,
  onMenuClick,
  gameType,
  gameMode,
  entryFee,
}: GameNavbarProps) {
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <>
      <nav className="h-14 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between px-4">
        {/* Left: Back Button */}
        <button
          onClick={() => router.push('/dashboard')}
          className="text-gray-400 hover:text-white transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        {/* Center: Player Info (hidden for COMPUTER games) */}
        {gameType === 'PVP' && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">
              {playerAvatar || playerName.charAt(0).toUpperCase()}
            </div>
            <div className="text-left space-y-0.5">
              <p className="text-sm font-bold text-white leading-none">{playerName}</p>
              <p className="text-[10px] text-white-60 leading-none">
                {playerWins + playerLosses > 0
                  ? `${Math.round((playerWins / (playerWins + playerLosses)) * 100)}% (${playerWins}W-${playerLosses}L)`
                  : '0W-0L'}
              </p>
              {gameMode === 'PAID' && entryFee && (
                <p className="text-[10px] text-gold-accent leading-none">
                  Entry: {entryFee} • Pot: {entryFee * 2} USDC
                </p>
              )}
            </div>
          </div>
        )}

        {/* Center Title for COMPUTER games */}
        {gameType === 'COMPUTER' && (
          <div className="text-center">
            <p className="text-sm font-bold text-white">vs Computer</p>
          </div>
        )}

        {/* Right: Timer & Menu (hidden timer for COMPUTER games) */}
        <div className="flex items-center gap-3">
          {gameType === 'PVP' && (
            <div className="text-lg font-mono text-white">{formatTime(opponentTime)}</div>
          )}
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
            </svg>
          </button>
        </div>
      </nav>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {showMenu && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMenu(false)}
              className="fixed inset-0 bg-black/50 z-40"
            />

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="fixed top-16 right-4 bg-zinc-900 border-2 border-zinc-700 rounded-lg shadow-2xl z-50 w-48"
            >
              <button
                onClick={() => {
                  router.push('/dashboard');
                  setShowMenu(false);
                }}
                className="w-full px-4 py-3 text-left text-white hover:bg-zinc-800 transition-colors border-b border-zinc-700"
              >
                Exit Game
              </button>
              <button
                onClick={() => setShowMenu(false)}
                className="w-full px-4 py-3 text-left text-gray-400 hover:bg-zinc-800 transition-colors"
                disabled
              >
                Settings
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
