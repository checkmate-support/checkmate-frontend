'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameSocket } from '@/hooks/useGameSocket';
import { ChessBoard } from '@/components/game/ChessBoard';
import { GameNavbar } from '@/components/game/GameNavbar';
import { TimerBar } from '@/components/game/TimerBar';
import { CompactMoveHistory } from '@/components/game/CompactMoveHistory';
import { GameOverModal } from '@/components/game/GameOverModal';
import { getUserIdFromToken, getCurrentUser } from '@/lib/auth-utils';

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params?.gameId as string;

  const userId = getUserIdFromToken();
  const user = getCurrentUser();

  const [showDrawOffer, setShowDrawOffer] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isResigning, setIsResigning] = useState(false);

  useEffect(() => {
    if (!userId) {
      router.push('/?login=true');
    }
  }, [userId, router]);

  const {
    isConnected,
    gameState,
    makeMove,
    resign,
    offerDraw,
    respondDraw,
  } = useGameSocket({
    gameId,
    userId: userId || '',
    onGameUpdate: (state) => {
      console.log('Game updated:', state);
    },
    onError: (err) => {
      setError(err);
      setTimeout(() => setError(null), 5000);
    },
    onDrawOffered: () => {
      setShowDrawOffer(true);
    },
    onDrawAccepted: () => {
      setShowDrawOffer(false);
    },
    onDrawDeclined: () => {
      setShowDrawOffer(false);
    },
  });

  // Determine player color
  const isWhitePlayer = gameState?.whitePlayer?.id === userId;
  const isBlackPlayer = gameState?.blackPlayer?.id === userId;
  const playerColor: 'white' | 'black' = isWhitePlayer ? 'white' : 'black';

  // Determine if it's player's turn
  // For COMPUTER games, user is always white, so only white's turn is playable
  const isPlayerTurn =
    gameState?.type === 'COMPUTER'
      ? gameState.currentTurn === 'white'
      : (isWhitePlayer && gameState?.currentTurn === 'white') ||
        (isBlackPlayer && gameState?.currentTurn === 'black');

  const currentPlayer = isWhitePlayer ? gameState?.whitePlayer : gameState?.blackPlayer;
  const opponent = isWhitePlayer ? gameState?.blackPlayer : gameState?.whitePlayer;

  // Calculate time control for max time
  const getMaxTime = (timeControl: string) => {
    const minutes = parseInt(timeControl.split('+')[0]);
    return minutes * 60 * 1000; // Convert to milliseconds
  };

  const handleResign = () => {
    if (isResigning || gameState?.status !== 'IN_PROGRESS') return;
    setIsResigning(true);
    resign();
  };

  const handleOfferDraw = () => {
    offerDraw();
    setShowDrawOffer(true);
  };

  const handleRespondDraw = (accept: boolean) => {
    respondDraw(accept);
    setShowDrawOffer(false);
  };

  // Handle client-side mounting to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (mounted && !userId) {
      router.push('/?login=true');
    }
  }, [mounted, userId, router]);

  // Show game over modal when game ends and reset resign guard
  useEffect(() => {
    if (gameState?.status === 'COMPLETED') {
      if (!showGameOver) setShowGameOver(true);
      setIsResigning(false);
    }
  }, [gameState?.status, showGameOver]);

  // Show loading state during SSR and initial client render
  if (!mounted) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  if (!gameId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white">Invalid game ID</p>
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white">Please login to play</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-black text-white overflow-hidden">
      {/* Connection Status */}
      {!isConnected && (
        <div className="fixed top-16 right-4 z-50">
          <div className="bg-yellow-500/20 border-2 border-yellow-500 rounded-lg px-4 py-2 backdrop-blur-sm">
            <p className="text-yellow-500 font-semibold text-sm">Connecting...</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50"
        >
          <div className="bg-red-500/20 border-2 border-red-500 rounded-lg px-6 py-3 backdrop-blur-sm">
            <p className="text-red-500 font-semibold text-sm">{error}</p>
          </div>
        </motion.div>
      )}

      {/* Draw Offer Dialog */}
      {showDrawOffer && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-zinc-900 border-2 border-purple-500 rounded-xl p-6 max-w-sm mx-4">
            <h3 className="text-xl font-bold text-white mb-3">Draw Offered</h3>
            <p className="text-gray-400 mb-6">Your opponent has offered a draw. Do you accept?</p>
            <div className="flex gap-3">
              <button
                onClick={() => handleRespondDraw(false)}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-500 rounded-lg font-semibold transition-colors"
              >
                Decline
              </button>
              <button
                onClick={() => handleRespondDraw(true)}
                className="flex-1 px-4 py-3 bg-green-600 hover:bg-green-500 rounded-lg font-semibold transition-colors"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      <GameOverModal
        isOpen={showGameOver}
        result={gameState?.result}
        reason={gameState?.status === 'COMPLETED' ? 'Game finished' : undefined}
        isWinner={
          (gameState?.result === 'WHITE_WIN' && isWhitePlayer) ||
          (gameState?.result === 'BLACK_WIN' && isBlackPlayer)
        }
        onClose={() => setShowGameOver(false)}
      />

      {/* Desktop: Show traditional layout */}
      <div className="hidden lg:flex flex-col flex-1">
        <div className="p-8">
          <div className="max-w-7xl mx-auto grid grid-cols-3 gap-6">
            {/* Left - Opponent Info */}
            <div className="space-y-4">
              <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold">
                    {gameState?.type === 'COMPUTER'
                      ? 'AI'
                      : (opponent?.username?.charAt(0).toUpperCase() || 'O')}
                  </div>
                  <div>
                    <p className="font-bold text-white">
                      {gameState?.type === 'COMPUTER'
                        ? `AI (${gameState.aiDifficulty})`
                        : opponent?.username || 'Waiting...'}
                    </p>
                    <p className="text-sm text-gray-400">
                      {gameState?.type === 'COMPUTER'
                        ? 'Computer'
                        : `ELO: ${opponent?.eloRating || '?'}`}
                    </p>
                  </div>
                </div>
                {gameState?.whiteTime !== undefined && gameState?.blackTime !== undefined && (
                  <div className="bg-zinc-800 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Time Remaining</p>
                    <p className="text-2xl font-mono font-bold text-white">
                      {Math.floor(
                        (playerColor === 'white' ? gameState.blackTime : gameState.whiteTime) / 60000,
                      )}
                      :
                      {String(
                        Math.floor(
                          ((playerColor === 'white' ? gameState.blackTime : gameState.whiteTime) %
                            60000) /
                            1000,
                        ),
                      ).padStart(2, '0')}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Center - ChessBoard */}
            <div className="flex items-center justify-center">
              {gameState ? (
                <ChessBoard
                  fen={gameState.fen}
                  onMove={makeMove}
                  orientation={playerColor}
                  isPlayerTurn={isPlayerTurn}
                  disabled={gameState.status !== 'IN_PROGRESS'}
                />
              ) : (
                <div className="w-full aspect-square bg-zinc-900 rounded-lg flex items-center justify-center">
                  <p className="text-gray-500">Loading game...</p>
                </div>
              )}
            </div>

            {/* Right - Player Info & Controls */}
            <div className="space-y-4">
              <div className="bg-zinc-900 rounded-xl p-4 border border-zinc-800">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold">
                    {currentPlayer?.username?.charAt(0).toUpperCase() || 'Y'}
                  </div>
                  <div>
                    <p className="font-bold text-white">{currentPlayer?.username || 'You'}</p>
                    <p className="text-sm text-gray-400">ELO: {currentPlayer?.eloRating || user?.eloRating || 1200}</p>
                  </div>
                </div>
                {gameState?.whiteTime !== undefined && gameState?.blackTime !== undefined && (
                  <div className="bg-zinc-800 rounded-lg p-3">
                    <p className="text-xs text-gray-400 mb-1">Your Time</p>
                    <p className="text-2xl font-mono font-bold text-white">
                      {Math.floor(
                        (playerColor === 'white' ? gameState.whiteTime : gameState.blackTime) / 60000,
                      )}
                      :
                      {String(
                        Math.floor(
                          ((playerColor === 'white' ? gameState.whiteTime : gameState.blackTime) %
                            60000) /
                            1000,
                        ),
                      ).padStart(2, '0')}
                    </p>
                  </div>
                )}
              </div>

              {/* Game Controls */}
              <div className="space-y-2">
                <button
                  onClick={handleResign}
                  disabled={isResigning || gameState?.status !== 'IN_PROGRESS'}
                  className="w-full px-4 py-3 bg-red-600 hover:bg-red-500 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResigning ? 'Resigning...' : 'Resign'}
                </button>
                {gameState?.type === 'PVP' && (
                  <button
                    onClick={handleOfferDraw}
                    disabled={gameState?.status !== 'IN_PROGRESS'}
                    className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Offer Draw
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: Chess.com style layout */}
      <div className="lg:hidden flex flex-col flex-1">
        {/* Navbar */}
        <GameNavbar
          playerName={user?.username || 'Player'}
          playerElo={user?.eloRating || 1200}
          opponentTime={
            gameState
              ? playerColor === 'white'
                ? gameState.blackTime || 0
                : gameState.whiteTime || 0
              : 0
          }
          gameType={gameState?.type === 'COMPUTER' ? 'COMPUTER' : 'PVP'}
        />

        {/* Opponent Timer Bar */}
        {gameState && (
          <TimerBar
            time={playerColor === 'white' ? gameState.blackTime || 0 : gameState.whiteTime || 0}
            maxTime={getMaxTime(gameState.timeControl)}
            isActive={!isPlayerTurn && gameState.status === 'IN_PROGRESS'}
            playerName={
              gameState.type === 'COMPUTER'
                ? `AI (${gameState.aiDifficulty})`
                : opponent?.username || 'Opponent'
            }
            color={playerColor === 'white' ? 'black' : 'white'}
            position="top"
          />
        )}

        {/* ChessBoard - Fills available space */}
        <div className="flex-1 flex items-center justify-center p-2 bg-zinc-950">
          {gameState ? (
            <ChessBoard
              fen={gameState.fen}
              onMove={makeMove}
              orientation={playerColor}
              isPlayerTurn={isPlayerTurn}
              disabled={gameState.status !== 'IN_PROGRESS'}
            />
          ) : (
            <div className="w-full aspect-square bg-zinc-900 rounded-lg flex items-center justify-center">
              <p className="text-gray-500">Loading game...</p>
            </div>
          )}
        </div>

        {/* Player Timer Bar */}
        {gameState && (
          <TimerBar
            time={playerColor === 'white' ? gameState.whiteTime || 0 : gameState.blackTime || 0}
            maxTime={getMaxTime(gameState.timeControl)}
            isActive={isPlayerTurn && gameState.status === 'IN_PROGRESS'}
            playerName={currentPlayer?.username || 'You'}
            color={playerColor}
            position="bottom"
          />
        )}

        {/* Move History - Collapsible */}
        <CompactMoveHistory moves={gameState?.moves || []} />

        {/* Bottom Controls - Sticky */}
        <div className="bg-zinc-900 border-t border-zinc-700 p-4 flex gap-2">
          <button
            onClick={handleResign}
            disabled={isResigning || !gameState || gameState.status !== 'IN_PROGRESS'}
            className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-500 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isResigning ? 'Resigning...' : 'Resign'}
          </button>
          {gameState?.type === 'PVP' && (
            <button
              onClick={handleOfferDraw}
              disabled={!gameState || gameState.status !== 'IN_PROGRESS'}
              className="flex-1 px-4 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Draw
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
