'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { gameApi, CreateGameDto } from '@/lib/api/game';
import { useRouter } from 'next/navigation';

interface CreateGameModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateGameModal({ isOpen, onClose }: CreateGameModalProps) {
  const router = useRouter();
  const [gameType, setGameType] = useState<'PVP' | 'COMPUTER'>('PVP');
  const [gameMode, setGameMode] = useState<'FREE' | 'PAID'>('FREE');
  const [timeControl, setTimeControl] = useState('5+0');
  const [aiDifficulty, setAiDifficulty] = useState<number>(1200);
  const [entryFee, setEntryFee] = useState<number>(0);

  const createGameMutation = useMutation({
    mutationFn: async (data: CreateGameDto) => {
      const game = await gameApi.createGame(data);

      // Auto-start COMPUTER games immediately
      if (data.type === 'COMPUTER') {
        return await gameApi.startGame(game.id);
      }

      return game;
    },
    onSuccess: (game) => {
      router.push(`/game/${game.id}`);
      onClose();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const data: CreateGameDto = {
      type: gameType,
      mode: gameMode,
      timeControl,
      entryFee: gameMode === 'PAID' ? entryFee : undefined,
      aiDifficulty: gameType === 'COMPUTER' ? aiDifficulty : undefined,
    };

    createGameMutation.mutate(data);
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
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50"
          >
            <div className="bg-zinc-900 border-2 border-purple-500 rounded-2xl p-6 shadow-2xl">
              <h2 className="text-2xl font-bold text-white mb-6">Create New Game</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Game Type */}
                <div>
                  <label className="block text-white font-medium mb-2">Game Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGameType('PVP')}
                      className={`p-3 rounded-lg font-semibold transition-colors ${
                        gameType === 'PVP'
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 text-gray-400 hover:bg-white/20'
                      }`}
                    >
                      vs Player
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameType('COMPUTER')}
                      className={`p-3 rounded-lg font-semibold transition-colors ${
                        gameType === 'COMPUTER'
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 text-gray-400 hover:bg-white/20'
                      }`}
                    >
                      vs Computer
                    </button>
                  </div>
                </div>

                {/* AI Difficulty (only for COMPUTER games) */}
                {gameType === 'COMPUTER' && (
                  <div>
                    <label className="block text-white font-medium mb-2">AI Difficulty</label>
                    <select
                      value={aiDifficulty}
                      onChange={(e) => setAiDifficulty(Number(e.target.value))}
                      className="w-full p-3 bg-white/10 border-2 border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-500"
                    >
                      <option value={1200}>Beginner (1200)</option>
                      <option value={1600}>Intermediate (1600)</option>
                      <option value={2000}>Advanced (2000)</option>
                      <option value={2400}>Expert (2400)</option>
                    </select>
                  </div>
                )}

                {/* Game Mode */}
                <div>
                  <label className="block text-white font-medium mb-2">Game Mode</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGameMode('FREE')}
                      className={`p-3 rounded-lg font-semibold transition-colors ${
                        gameMode === 'FREE'
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 text-gray-400 hover:bg-white/20'
                      }`}
                    >
                      Free
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameMode('PAID')}
                      className={`p-3 rounded-lg font-semibold transition-colors ${
                        gameMode === 'PAID'
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 text-gray-400 hover:bg-white/20'
                      }`}
                    >
                      Paid
                    </button>
                  </div>
                </div>

                {/* Entry Fee (only for PAID games) */}
                {gameMode === 'PAID' && (
                  <div>
                    <label className="block text-white font-medium mb-2">Entry Fee (USDC)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={entryFee}
                      onChange={(e) => setEntryFee(Number(e.target.value))}
                      className="w-full p-3 bg-white/10 border-2 border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-500"
                      placeholder="0.00"
                    />
                  </div>
                )}

                {/* Time Control */}
                <div>
                  <label className="block text-white font-medium mb-2">Time Control</label>
                  <select
                    value={timeControl}
                    onChange={(e) => setTimeControl(e.target.value)}
                    className="w-full p-3 bg-white/10 border-2 border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="3+0">3 minutes</option>
                    <option value="5+0">5 minutes</option>
                    <option value="10+0">10 minutes</option>
                    <option value="30+0">30 minutes</option>
                  </select>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg font-semibold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createGameMutation.isPending}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {createGameMutation.isPending ? 'Creating...' : 'Create Game'}
                  </button>
                </div>

                {/* Error */}
                {createGameMutation.isError && (
                  <p className="text-red-500 text-sm text-center mt-2">
                    {createGameMutation.error instanceof Error
                      ? createGameMutation.error.message
                      : 'Failed to create game'}
                  </p>
                )}
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
