'use client';

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameSocket } from '@/hooks/useGameSocket';
import { ChessBoard } from '@/components/game/ChessBoard';
import { GameNavbar } from '@/components/game/GameNavbar';
import { TimerBar } from '@/components/game/TimerBar';
import { CompactMoveHistory } from '@/components/game/CompactMoveHistory';
import { GameOverModal } from '@/components/game/GameOverModal';
import { useAuth } from '@/contexts/AuthContext';

export default function GamePage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuth();

  // Support both direct gameId route and session-based query param
  const gameId = params?.gameId as string | undefined;
  const sessionId = searchParams?.get('session') || undefined;

  const userId = user?.id;

  const [showDrawOffer, setShowDrawOffer] = useState(false);
  const [showGameOver, setShowGameOver] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [isResigning, setIsResigning] = useState(false);
  const [showResignConfirm, setShowResignConfirm] = useState(false);
  // Track game end info for immediate modal display
  const [gameEndInfo, setGameEndInfo] = useState<{ isWinner: boolean; result: string } | null>(null);

  // Redirect to login if not authenticated (after AuthContext completes)
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/?login=true');
    }
  }, [authLoading, user, router]);

  const {
    isConnected,
    gameState,
    isAiThinking,
    makeMove,
    resign,
    offerDraw,
    respondDraw,
  } = useGameSocket({
    gameId: gameId || undefined, // Optional for session-based join
    sessionId, // Optional for session-based join
    userId: userId || '',
    onGameUpdate: (state) => {
      console.log('Game updated:', state);

      // If we joined via session and now have gameId, update URL
      if (sessionId && state.id && !gameId) {
        router.replace(`/game/${state.id}`, { scroll: false });
      }
    },
    onError: (err) => {
      setError(err);
      setTimeout(() => setError(null), 5000);
    },
    onPlayerResigned: (data) => {
      console.log('Player resigned immediately, showing game over modal:', data);
      // data.userId = who resigned, data.result = game result (WHITE_WIN or BLACK_WIN)
      // If I resigned → I'm the loser, if opponent resigned → I'm the winner
      const iResigned = data.userId === userId;
      const isWinner = !iResigned;

      console.log(`Resign event - I resigned: ${iResigned}, I won: ${isWinner}, Result: ${data.result}`);

      // Store game end info for immediate modal display with correct emoji
      setGameEndInfo({ isWinner, result: data.result });
      setShowGameOver(true);
      setIsResigning(false);
    },
    onDrawOffered: () => {
      setShowDrawOffer(true);
    },
    onDrawAccepted: () => {
      console.log('Draw accepted immediately, showing game over modal');

      // Store game end info for immediate modal display (nobody wins in a draw)
      setGameEndInfo({ isWinner: false, result: 'DRAW' });
      setShowGameOver(true);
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

  // Format time for display (milliseconds to M:SS)
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleResign = () => {
    if (isResigning || gameState?.status !== 'IN_PROGRESS') return;
    setShowResignConfirm(true);
  };

  const confirmResign = () => {
    setShowResignConfirm(false);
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

      {/* Resign Confirmation Modal */}
      {showResignConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border-2 border-red-500 rounded-xl p-6 max-w-sm mx-4"
          >
            <h3 className="text-xl font-bold text-white mb-3">Resign Game?</h3>
            <p className="text-gray-400 mb-6">Are you sure you want to resign? This will count as a loss.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowResignConfirm(false)}
                className="flex-1 px-4 py-2.5 bg-zinc-700 hover:bg-zinc-600 text-white rounded-lg font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmResign}
                className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-semibold transition-colors"
              >
                Yes, Resign
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Game Over Modal */}
      <GameOverModal
        isOpen={showGameOver}
        result={gameEndInfo?.result ?? gameState?.result}
        reason={gameState?.status === 'COMPLETED' ? 'Game finished' : undefined}
        isWinner={
          gameEndInfo
            ? gameEndInfo.isWinner
            : (gameState?.result === 'WHITE_WIN' && isWhitePlayer) ||
              (gameState?.result === 'BLACK_WIN' && isBlackPlayer)
        }
        gameId={gameState?.id || gameId}
        onClose={() => {
          setShowGameOver(false);
          setGameEndInfo(null); // Clear game end info when modal closes
        }}
      />

      {/* UNIFIED RESPONSIVE LAYOUT - Single component tree, no unmount/remount */}
      <div className="flex flex-col flex-1">
        {/* Mobile Navbar - Only visible on mobile */}
        <div className="lg:hidden">
          <GameNavbar
            playerName={opponent?.username || 'Opponent'}
            playerWins={opponent?.wins || 0}
            playerLosses={opponent?.losses || 0}
            opponentTime={
              gameState
                ? playerColor === 'white'
                  ? gameState.blackTime || 0
                  : gameState.whiteTime || 0
                : 0
            }
            gameType={gameState?.type === 'COMPUTER' ? 'COMPUTER' : 'PVP'}
            gameMode={gameState?.mode as 'FREE' | 'PAID' | undefined}
            entryFee={gameState?.entryFee}
          />
        </div>

        {/* Mobile Timer Bars - Only visible on mobile */}
        {gameState && (
          <div className="lg:hidden">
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
          </div>
        )}

        {/* Main Content Container */}
        <div className="flex flex-col flex-1 w-full max-w-7xl mx-auto p-2 lg:p-4 min-h-0">
          {/* Desktop Opponent Bar - Only visible on desktop */}
          <div className="hidden lg:flex items-center justify-between bg-zinc-900 rounded-t-xl px-4 py-3 border border-zinc-800 transition-all duration-300 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-sm font-bold">
                {gameState?.type === 'COMPUTER'
                  ? 'AI'
                  : (opponent?.username?.charAt(0).toUpperCase() || 'O')}
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-white">
                  {gameState?.type === 'COMPUTER'
                    ? `AI (${gameState.aiDifficulty})`
                    : opponent?.username || 'Waiting...'}
                </p>
                {gameState?.type !== 'COMPUTER' && opponent && (
                  <div className="text-xs space-y-0.5">
                    <div className="text-white-60">
                      {(() => {
                        const total = (opponent.wins || 0) + (opponent.losses || 0) + (opponent.draws || 0);
                        const wr = total > 0 ? Math.round(((opponent.wins || 0) / total) * 100) : 0;
                        const record = (opponent.draws || 0) > 0
                          ? `${opponent.wins}W-${opponent.losses}L-${opponent.draws}D`
                          : `${opponent.wins || 0}W-${opponent.losses || 0}L`;
                        return `${wr}% (${record})`;
                      })()}
                    </div>
                    {gameState?.mode === 'PAID' && gameState?.entryFee && (
                      <div className="text-gold-accent">
                        Entry: {gameState.entryFee} USDC • Pot: {gameState.entryFee * 2} USDC
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            {gameState?.whiteTime !== undefined && gameState?.blackTime !== undefined && (
              <div className={`px-4 py-1.5 rounded-lg font-mono text-xl font-bold ${
                !isPlayerTurn && gameState.status === 'IN_PROGRESS'
                  ? 'bg-white text-black'
                  : 'bg-zinc-800 text-gray-300'
              }`}>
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
              </div>
            )}
          </div>

          {/* Main Grid: Board + Sidebar (responsive) */}
          <div
            className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-0 flex-1 min-h-0"
            style={{ maxHeight: 'calc(100vh - 180px)' }}
          >
            {/* Chess Board Container */}
            <div className="flex items-center justify-center p-2 md:p-4 lg:bg-zinc-950 overflow-hidden flex-1 min-h-0 transition-all duration-300">
              <div
                className="w-full aspect-square mx-auto relative"
                style={{
                  maxWidth: 'min(100%, calc(100vw - 1rem), calc(100dvh - 16rem))',
                  maxHeight: 'min(100%, calc(100vw - 1rem), calc(100dvh - 16rem))'
                }}
              >
                {gameState ? (
                  <>
                    <ChessBoard
                      key={`board-${gameId}-${playerColor}`}
                      fen={gameState.fen}
                      onMove={makeMove}
                      orientation={playerColor}
                      isPlayerTurn={isPlayerTurn}
                      disabled={gameState.status !== 'IN_PROGRESS' || isResigning}
                    />

                    {/* AI Thinking Overlay */}
                    {isAiThinking && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-lg pointer-events-none z-10">
                        <div className="bg-zinc-800 px-6 py-4 rounded-lg shadow-xl flex items-center gap-3">
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span className="text-white font-medium">AI is thinking...</span>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="w-full aspect-square bg-zinc-900 flex items-center justify-center rounded-lg">
                    <p className="text-gray-500">Loading game...</p>
                  </div>
                )}
              </div>
            </div>

            {/* Desktop Side Panel - Only visible on desktop */}
            <div className="hidden lg:flex bg-zinc-900 border-l border-zinc-800 flex-col overflow-hidden transition-all duration-300">
              {/* Move History */}
              <div className="flex-1 overflow-hidden flex flex-col">
                <div className="px-4 py-3 border-b border-zinc-800">
                  <p className="text-sm font-semibold text-gray-400">Moves</p>
                </div>
                <div className="flex-1 overflow-y-auto px-4 py-2">
                  {gameState?.moves && gameState.moves.length > 0 ? (
                    <div className="space-y-1">
                      {Array.from({ length: Math.ceil((gameState.moves || []).length / 2) }, (_, i) => {
                        const whiteMove = gameState.moves[i * 2];
                        const blackMove = gameState.moves[i * 2 + 1];
                        return (
                          <div
                            key={i}
                            className="flex items-center gap-2 text-sm font-mono py-0.5"
                          >
                            <span className="text-gray-500 w-8 text-right">{i + 1}.</span>
                            <span className="flex-1 text-gray-200">{whiteMove?.san || '-'}</span>
                            {blackMove && (
                              <span className="flex-1 text-gray-200">{blackMove.san}</span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm text-center py-8">No moves yet</p>
                  )}
                </div>
              </div>

              {/* Game Controls */}
              <div className="p-3 border-t border-zinc-800 space-y-2">
                <button
                  onClick={handleResign}
                  disabled={isResigning || gameState?.status !== 'IN_PROGRESS'}
                  className="w-full px-4 py-2.5 bg-red-600 hover:bg-red-500 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResigning ? 'Resigning...' : 'Resign'}
                </button>
                {gameState?.type === 'PVP' && (
                  <button
                    onClick={handleOfferDraw}
                    disabled={gameState?.status !== 'IN_PROGRESS'}
                    className="w-full px-4 py-2.5 bg-zinc-700 hover:bg-zinc-600 rounded-lg font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Offer Draw
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Player Bar - Only visible on desktop */}
          <div className="hidden lg:flex items-center justify-between bg-zinc-900 rounded-b-xl px-4 py-3 border border-t-0 border-zinc-800 transition-all duration-300 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold">
                {currentPlayer?.username?.charAt(0).toUpperCase() || 'Y'}
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-bold text-white">{currentPlayer?.username || 'You'}</p>
                {currentPlayer && (
                  <div className="text-xs space-y-0.5">
                    <div className="text-white-60">
                      {(() => {
                        const total = (currentPlayer.wins || 0) + (currentPlayer.losses || 0) + (currentPlayer.draws || 0);
                        const wr = total > 0 ? Math.round(((currentPlayer.wins || 0) / total) * 100) : 0;
                        const record = (currentPlayer.draws || 0) > 0
                          ? `${currentPlayer.wins}W-${currentPlayer.losses}L-${currentPlayer.draws}D`
                          : `${currentPlayer.wins || 0}W-${currentPlayer.losses || 0}L`;
                        return `${wr}% (${record})`;
                      })()}
                    </div>
                    {gameState?.mode === 'PAID' && gameState?.entryFee && (
                      <div className="text-gold-accent">
                        Entry: {gameState.entryFee} USDC • Pot: {gameState.entryFee * 2} USDC
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            {gameState?.whiteTime !== undefined && gameState?.blackTime !== undefined && (
              <div className={`px-4 py-1.5 rounded-lg font-mono text-xl font-bold ${
                isPlayerTurn && gameState.status === 'IN_PROGRESS'
                  ? 'bg-white text-black'
                  : 'bg-zinc-800 text-gray-300'
              }`}>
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
              </div>
            )}
          </div>
        </div>

        {/* Mobile Player Timer Bar - Only visible on small mobile */}
        {gameState && (
          <div className="md:hidden lg:hidden">
            <TimerBar
              time={playerColor === 'white' ? gameState.whiteTime || 0 : gameState.blackTime || 0}
              maxTime={getMaxTime(gameState.timeControl)}
              isActive={isPlayerTurn && gameState.status === 'IN_PROGRESS'}
              playerName={currentPlayer?.username || 'You'}
              color={playerColor}
              position="bottom"
            />
          </div>
        )}

        {/* Mobile Move History - Only visible on small mobile */}
        <div className="md:hidden lg:hidden">
          <CompactMoveHistory moves={gameState?.moves || []} />
        </div>

        {/* Mobile Bottom Controls - Only visible on small mobile */}
        <div className="md:hidden lg:hidden bg-zinc-900 border-t border-zinc-700 p-4 flex gap-2">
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

        {/* Medium Mobile Minimal Layout (768px-1023px) - Horizontal */}
        <div className="hidden md:flex lg:hidden bg-zinc-900 border-t border-zinc-700 px-4 py-2.5 items-center justify-between">
          {/* Timer Display - Left Aligned */}
          {gameState && (
            <div className="flex items-center gap-2.5">
              <div className={`w-2.5 h-2.5 rounded-full ${isPlayerTurn && gameState.status === 'IN_PROGRESS' ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-base font-mono font-bold text-white">
                {formatTime(playerColor === 'white' ? gameState.whiteTime || 0 : gameState.blackTime || 0)}
              </span>
            </div>
          )}

          {/* Action Button - Right Aligned */}
          <button
            onClick={handleResign}
            disabled={isResigning || !gameState || gameState.status !== 'IN_PROGRESS'}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {isResigning ? 'Resigning...' : 'Resign'}
          </button>
        </div>
      </div>
    </div>
  );
}
