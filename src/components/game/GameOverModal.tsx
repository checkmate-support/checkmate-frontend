'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface GameOverModalProps {
  isOpen: boolean;
  result: string | undefined;
  reason?: string;
  isWinner: boolean;
  gameId?: string;
  onClose: () => void;
}

export function GameOverModal({ isOpen, result, reason, isWinner, gameId, onClose }: GameOverModalProps) {
  const router = useRouter();

  const handleBackToDashboard = () => {
    // Mark this game as recently completed to prevent redirect loop
    if (gameId) {
      localStorage.setItem('recentlyCompletedGame', gameId);
      localStorage.setItem('recentlyCompletedTime', Date.now().toString());
    }
    router.push('/dashboard');
  };

  const getResultText = () => {
    if (!result) return 'Game Over';

    switch (result) {
      case 'WHITE_WIN':
      case 'BLACK_WIN':
        return isWinner ? 'You Won!' : 'You Lost';
      case 'DRAW':
        return 'Draw';
      default:
        return 'Game Over';
    }
  };

  const getResultIcon = () => {
    if (result === 'DRAW') return '🤝';
    return isWinner ? '🏆' : '😔';
  };

  const getResultColor = () => {
    if (result === 'DRAW') return 'from-yellow-500 to-orange-500';
    return isWinner ? 'from-green-500 to-emerald-500' : 'from-red-500 to-rose-500';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50 px-4"
          >
            <div className="bg-zinc-900 border-2 border-purple-500 rounded-2xl p-8 shadow-2xl">
              {/* Icon */}
              <div className="text-center mb-6">
                <div
                  className={`w-24 h-24 mx-auto rounded-full bg-gradient-to-br ${getResultColor()} flex items-center justify-center text-5xl mb-4`}
                >
                  {getResultIcon()}
                </div>
                <h2 className="text-3xl font-bold text-white mb-2">{getResultText()}</h2>
                {reason && <p className="text-gray-400 text-sm">{reason}</p>}
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleBackToDashboard}
                  className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg font-semibold transition-all"
                >
                  Back to Dashboard
                </button>
                <button
                  onClick={() => {
                    onClose();
                    // Also mark as recently completed before Play Again
                    if (gameId) {
                      localStorage.setItem('recentlyCompletedGame', gameId);
                      localStorage.setItem('recentlyCompletedTime', Date.now().toString());
                    }
                    router.push('/dashboard?createGame=true');
                  }}
                  className="w-full px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-colors"
                >
                  Play Again
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
