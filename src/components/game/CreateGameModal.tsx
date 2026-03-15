'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { gameApi, CreateGameDto } from '@/lib/api/game';
import { matchmakingApi } from '@/lib/api/matchmaking';
import { useRouter } from 'next/navigation';
import { useBalance } from '@/hooks/useBalance';
import { useDeposit } from '@/hooks/useDeposit';
import { useAccount } from 'wagmi';
import { useEntryFeePresets } from '@/hooks/useEntryFeePresets';
import { useTimeControlPresets } from '@/hooks/useTimeControlPresets';
import { getUserIdFromToken } from '@/lib/auth-utils';
import { ChevronDown } from 'lucide-react';
import { VsPlayerIcon, VsComputerIcon, FreeModeIcon, PaidModeIcon } from '@/components/icons';
import { MatchmakingQueue } from '@/components/matchmaking/MatchmakingQueue';
import { BLOCK_EXPLORERS, CHAIN_IDS } from '@/lib/web3/constants';
import { useChainId } from '@/hooks/use-network-config';

interface CreateGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRequestWalletConnect?: () => void;
  matchmakingAutoOpen?: {
    entryFee: number;
    timeControl: string;
  } | null;
}

export function CreateGameModal({ isOpen, onClose, onRequestWalletConnect, matchmakingAutoOpen }: CreateGameModalProps) {
  const router = useRouter();
  const { isConnected, address } = useAccount();
  const { escrow, wallet, refetchEscrow } = useBalance();
  const { deposit, isPending: isDepositPending, depositStep, isDepositConfirmed, isSuccess: isDepositSuccess, isEthBalanceLow, errorMessage: depositErrorMessage, approveHash, depositHash } = useDeposit();
  const { data: entryFeePresets = [3, 10, 15], isLoading: presetsLoading } = useEntryFeePresets();
  const { data: timeControlPresets = [3, 5, 10, 30] } = useTimeControlPresets();
  const [gameType, setGameType] = useState<'PVP' | 'COMPUTER'>('PVP');
  const [gameMode, setGameMode] = useState<'FREE' | 'PAID'>('FREE');
  const [timeControl, setTimeControl] = useState('5+0');
  const [aiDifficulty, setAiDifficulty] = useState<number>(400);
  const [entryFee, setEntryFee] = useState<number>(entryFeePresets[0] || 3);
  const [pendingGameData, setPendingGameData] = useState<CreateGameDto | null>(null);
  const [showWalletWarning, setShowWalletWarning] = useState(false);
  const [showMatchmaking, setShowMatchmaking] = useState(false);
  const userId = getUserIdFromToken();
  const currentChainId = useChainId();
  const explorerUrl = BLOCK_EXPLORERS[(currentChainId || CHAIN_IDS.BASE_MAINNET) as keyof typeof BLOCK_EXPLORERS] || 'https://basescan.org';

  // Set default time control from presets
  useEffect(() => {
    if (timeControlPresets.length > 0) {
      setTimeControl(`${timeControlPresets[0]}+0`);
    }
  }, [timeControlPresets]);

  // Set default entry fee from presets (syncs when admin updates settings)
  useEffect(() => {
    if (entryFeePresets.length > 0) {
      setEntryFee(entryFeePresets[0]);
    }
  }, [entryFeePresets]);

  // Check if user has sufficient escrow balance
  const escrowBalanceNum = parseFloat(escrow.usdc || '0');
  const needsPayment =
    gameMode === 'PAID' && entryFee > 0 && escrowBalanceNum < entryFee;

  // Calculate how much additional deposit is needed (considering existing escrow balance)
  const requiredDepositAmount = needsPayment
    ? Math.max(0, entryFee - escrowBalanceNum)
    : 0;
  const walletBalanceNum = parseFloat(wallet.usdc || '0');
  const hasInsufficientWallet = needsPayment && walletBalanceNum < requiredDepositAmount;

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
      setPendingGameData(null);
    },
  });

  // CRITICAL: Only create game after deposit is FULLY confirmed and recorded
  useEffect(() => {
    if (isDepositSuccess && pendingGameData && depositStep === 'idle') {
      // Deposit completed successfully (confirmed on-chain + recorded in backend)
      refetchEscrow(); // Refresh balance

      // For COMPUTER games, create game directly
      if (pendingGameData.type === 'COMPUTER') {
        createGameMutation.mutate(pendingGameData);
      }

      // For PVP games, join matchmaking queue
      if (pendingGameData.type === 'PVP') {
        matchmakingApi.joinQueue({
          entryFee: pendingGameData.entryFee || 0,
          timeControl: pendingGameData.timeControl,
        }).then(() => {
          setShowMatchmaking(true);
          setPendingGameData(null);
        }).catch((error) => {
          console.error('Failed to join matchmaking queue after payment:', error);
          setPendingGameData(null);
        });
      }
    }
  }, [isDepositSuccess, pendingGameData, depositStep, refetchEscrow, createGameMutation]);

  // Auto-switch to PAID mode after wallet connection
  useEffect(() => {
    if (isConnected && showWalletWarning) {
      setGameMode('PAID');
      setShowWalletWarning(false);
    }
  }, [isConnected, showWalletWarning]);

  // Auto-open matchmaking modal if user was in queue before page reload
  useEffect(() => {
    if (matchmakingAutoOpen && isOpen) {
      console.log('Auto-opening matchmaking with params:', matchmakingAutoOpen);
      // Set the game parameters from the persisted state
      setTimeControl(matchmakingAutoOpen.timeControl);
      setEntryFee(matchmakingAutoOpen.entryFee);
      setGameType('PVP');
      setGameMode(matchmakingAutoOpen.entryFee > 0 ? 'PAID' : 'FREE');
      // Show matchmaking modal immediately
      setShowMatchmaking(true);
    }
  }, [matchmakingAutoOpen, isOpen]);

  // Handle PAID button click - check wallet connection first
  const handlePaidModeClick = () => {
    if (!isConnected) {
      setShowWalletWarning(true);
      return;
    }
    setGameMode('PAID');
    setShowWalletWarning(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // COMPUTER games: Use direct game creation (existing flow)
    if (gameType === 'COMPUTER') {
      const data: CreateGameDto = {
        type: 'COMPUTER',
        mode: gameMode,
        timeControl,
        entryFee: gameMode === 'PAID' ? entryFee : undefined,
        aiDifficulty: aiDifficulty,
      };

      // For PAID games, trigger payment first
      if (needsPayment) {
        if (!address) {
          setShowWalletWarning(true);
          onRequestWalletConnect?.();
          return;
        }
        try {
          setPendingGameData(data);
          await deposit(requiredDepositAmount.toString());
        } catch (error) {
          console.error('Payment failed:', error);
          setPendingGameData(null);
        }
      } else {
        createGameMutation.mutate(data);
      }
      return;
    }

    // PVP games: Use matchmaking queue
    if (gameType === 'PVP') {
      // For PAID games, handle payment first
      if (needsPayment) {
        if (!address) {
          setShowWalletWarning(true);
          onRequestWalletConnect?.();
          return;
        }
        try {
          // Store matchmaking data for after payment
          setPendingGameData({
            type: 'PVP',
            mode: 'PAID',
            timeControl,
            entryFee: entryFee,
          });
          await deposit(requiredDepositAmount.toString());
          // Matchmaking will be triggered by useEffect after deposit
        } catch (error) {
          console.error('Payment failed:', error);
          setPendingGameData(null);
        }
      } else {
        // Show matchmaking modal (queue join will happen after WebSocket auth)
        setShowMatchmaking(true);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <React.Fragment key="modal">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal Container - Scrollable wrapper */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 overflow-y-auto"
            onClick={(e) => e.target === e.currentTarget && onClose()}
          >
            {/* Flexbox centering wrapper */}
            <div className="min-h-screen px-4 py-8 flex items-center justify-center">
              {/* Modal Content */}
              <div
                className="bg-zinc-900 border-2 border-gold-accent rounded-2xl p-6 shadow-2xl w-full max-w-md my-8"
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="text-2xl font-bold text-white mb-6">Create New Game</h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Game Type */}
                <div>
                  <label className="block text-white font-medium mb-3">Game Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setGameType('PVP')}
                      className={`relative flex items-center justify-center px-6 py-5 rounded-2xl font-semibold text-lg transition-all ${
                        gameType === 'PVP'
                          ? 'bg-[#C9934A] text-black shadow-lg border-2 border-[#C9934A]'
                          : 'bg-[#C9934A]/40 text-black/70 border-2 border-transparent hover:bg-[#C9934A]/50'
                      }`}
                    >
                      <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${gameType === 'PVP' ? 'opacity-30' : 'opacity-20'}`}>
                        <VsPlayerIcon size={60} className={gameType === 'PVP' ? 'text-black/50' : 'text-black/30'} />
                      </div>
                      <span className="relative z-10">vs Player</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGameType('COMPUTER');
                        if (gameMode === 'PAID') setGameMode('FREE');
                      }}
                      className={`relative flex items-center justify-center px-6 py-5 rounded-2xl font-semibold text-lg transition-all ${
                        gameType === 'COMPUTER'
                          ? 'bg-[#C9934A] text-black shadow-lg border-2 border-[#C9934A]'
                          : 'bg-[#C9934A]/40 text-black/70 border-2 border-transparent hover:bg-[#C9934A]/50'
                      }`}
                    >
                      <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${gameType === 'COMPUTER' ? 'opacity-30' : 'opacity-20'}`}>
                        <VsComputerIcon size={60} className={gameType === 'COMPUTER' ? 'text-black/50' : 'text-black/30'} />
                      </div>
                      <span className="relative z-10">vs Computer</span>
                    </button>
                  </div>
                </div>

                {/* AI Difficulty (only for COMPUTER games) */}
                {gameType === 'COMPUTER' && (
                  <div>
                    <label className="block text-white font-medium mb-2">AI Difficulty</label>
                    <div className="relative">
                      <select
                        value={aiDifficulty}
                        onChange={(e) => setAiDifficulty(Number(e.target.value))}
                        className="w-full px-6 py-4 pr-12 bg-[#C9934A] text-black font-semibold text-lg rounded-2xl border-2 border-transparent focus:outline-none focus:border-[#C9934A] appearance-none cursor-pointer"
                      >
                        <option value={400}>Beginner (400)</option>
                        <option value={1200}>Intermediate (1200)</option>
                        <option value={1800}>Advanced (1800)</option>
                        <option value={2400}>Expert (2400)</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black pointer-events-none" />
                    </div>
                  </div>
                )}

                {/* Game Mode */}
                <div>
                  <label className="block text-white font-medium mb-3">Game Mode</label>
                  <div className={`grid ${gameType === 'PVP' ? 'grid-cols-2' : 'grid-cols-1'} gap-4`}>
                    <button
                      type="button"
                      onClick={() => {
                        setGameMode('FREE');
                        setShowWalletWarning(false);
                      }}
                      className={`relative flex items-center justify-center px-6 py-5 rounded-2xl font-semibold text-lg transition-all ${
                        gameMode === 'FREE'
                          ? 'bg-[#C9934A] text-black shadow-lg border-2 border-[#C9934A]'
                          : 'bg-[#C9934A]/40 text-black/70 border-2 border-transparent hover:bg-[#C9934A]/50'
                      }`}
                    >
                      <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${gameMode === 'FREE' ? 'opacity-30' : 'opacity-20'}`}>
                        <FreeModeIcon size={60} className={gameMode === 'FREE' ? 'text-black/50' : 'text-black/30'} />
                      </div>
                      <span className="relative z-10">Free</span>
                    </button>
                    {gameType === 'PVP' && (
                      <button
                        type="button"
                        onClick={handlePaidModeClick}
                        className={`relative flex items-center justify-center px-6 py-5 rounded-2xl font-semibold text-lg transition-all ${
                          gameMode === 'PAID'
                            ? 'bg-[#C9934A] text-black shadow-lg border-2 border-[#C9934A]'
                            : 'bg-[#C9934A]/40 text-black/70 border-2 border-transparent hover:bg-[#C9934A]/50'
                        }`}
                      >
                        <div className={`absolute left-3 top-1/2 -translate-y-1/2 ${gameMode === 'PAID' ? 'opacity-30' : 'opacity-20'}`}>
                          <PaidModeIcon size={60} className={gameMode === 'PAID' ? 'text-black/50' : 'text-black/30'} />
                        </div>
                        <span className="relative z-10">Paid</span>
                      </button>
                    )}
                  </div>

                  {/* Wallet Connection Warning */}
                  {showWalletWarning && !isConnected && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg"
                    >
                      <p className="text-yellow-500 text-sm font-medium mb-2">
                        Wallet Connection Required
                      </p>
                      <p className="text-white-80 text-xs mb-3">
                        You need to connect your wallet to create paid games with entry fees.
                      </p>
                      <button
                        type="button"
                        onClick={onRequestWalletConnect}
                        className="w-full px-4 py-2 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-semibold rounded-lg transition-all"
                      >
                        Connect Wallet
                      </button>
                    </motion.div>
                  )}
                </div>

                {/* Entry Fee (only for PAID games) */}
                {gameMode === 'PAID' && (
                  <div>
                    <label className="block text-white font-medium mb-2">Entry Fee (USDC)</label>

                    {/* Entry Fee Dropdown */}
                    <div className="relative">
                      <select
                        value={entryFee}
                        onChange={(e) => setEntryFee(Number(e.target.value))}
                        disabled={presetsLoading}
                        className="w-full px-6 py-4 pr-12 bg-[#C9934A] text-black font-semibold text-lg rounded-2xl border-2 border-transparent focus:outline-none focus:border-[#C9934A] appearance-none cursor-pointer"
                      >
                        {entryFeePresets.map((fee) => (
                          <option key={`entry-fee-${fee}`} value={fee}>
                            {fee} USDC
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black pointer-events-none" />
                    </div>

                    {/* Balance Info */}
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="text-white-60">Your Escrow Balance:</span>
                      <span className="font-semibold text-gold-accent">
                        {escrow.usdc || '0'} USDC
                      </span>
                    </div>

                    {/* Payment Info */}
                    {needsPayment && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 p-3 bg-gold-accent/10 border border-gold-accent/30 rounded-lg"
                      >
                        <p className="text-gold-accent text-sm font-medium mb-1">
                          Payment Required
                        </p>
                        <p className="text-white-80 text-xs">
                          You'll need to approve and deposit {requiredDepositAmount.toFixed(2)} USDC to escrow
                          {escrowBalanceNum > 0 && ` (you already have ${escrowBalanceNum.toFixed(2)} USDC in escrow)`}.
                          Click "Pay & Create Game" to continue.
                        </p>
                      </motion.div>
                    )}

                    {/* Wallet USDC Balance Warning */}
                    {hasInsufficientWallet && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg"
                      >
                        <p className="text-red-500 text-sm font-medium mb-1">
                          Insufficient Wallet USDC
                        </p>
                        <p className="text-white-80 text-xs">
                          You need {requiredDepositAmount.toFixed(2)} USDC in your wallet to deposit.
                          Your current wallet balance: {wallet.usdc || '0'} USDC
                        </p>
                      </motion.div>
                    )}

                    {/* Gas Fee Warning */}
                    {gameMode === 'PAID' && isConnected && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`mt-3 p-3 rounded-lg ${
                          isEthBalanceLow
                            ? 'bg-red-500/10 border border-red-500/30'
                            : 'bg-blue-500/10 border border-blue-500/30'
                        }`}
                      >
                        <p className={`text-sm font-medium mb-1 ${isEthBalanceLow ? 'text-red-500' : 'text-blue-400'}`}>
                          {isEthBalanceLow ? '⚠️ Low ETH Balance' : 'ℹ️ Gas Fees Required'}
                        </p>
                        <p className="text-white-80 text-xs">
                          You need ETH in your wallet to pay for gas fees (~$0.01-0.10 per transaction).
                          Your current balance: <span className="font-semibold">{wallet.ethFormatted}</span>
                          {isEthBalanceLow && (
                            <>
                              <br />
                              <span className="text-yellow-400 text-sm">
                                Please add ETH to your wallet to continue.
                              </span>
                            </>
                          )}
                        </p>
                      </motion.div>
                    )}
                  </div>
                )}

                {/* Time Control */}
                <div>
                  <label className="block text-white font-medium mb-2">Time Control</label>
                  <div className="relative">
                    <select
                      value={timeControl}
                      onChange={(e) => setTimeControl(e.target.value)}
                      className="w-full px-6 py-4 pr-12 bg-[#C9934A] text-black font-semibold text-lg rounded-2xl border-2 border-transparent focus:outline-none focus:border-[#C9934A] appearance-none cursor-pointer"
                    >
                      {timeControlPresets.map((minutes) => (
                        <option key={`tc-${minutes}`} value={`${minutes}+0`}>
                          {minutes} mins
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-black pointer-events-none" />
                  </div>
                </div>

                {/* Deposit Progress */}
                {isDepositPending && depositStep !== 'idle' && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-zinc-800 border border-zinc-700 rounded-xl"
                  >
                    <p className="text-white font-medium text-sm mb-3">Transaction in Progress</p>
                    <div className="space-y-3">
                      {/* Step 1: Approving */}
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          depositStep === 'approving' ? 'bg-gold-accent text-black animate-pulse' :
                          (depositStep === 'depositing' || depositStep === 'recording') ? 'bg-green-500 text-white' :
                          'bg-zinc-600 text-zinc-400'
                        }`}>
                          {(depositStep === 'depositing' || depositStep === 'recording') ? '!' : '1'}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${depositStep === 'approving' ? 'text-gold-accent' : 'text-gray-400'}`}>
                            Approving USDC
                          </p>
                          {approveHash && (
                            <a
                              href={`${explorerUrl}/tx/${approveHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-400 hover:underline"
                            >
                              {approveHash.slice(0, 10)}...{approveHash.slice(-8)}
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Step 2: Depositing */}
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          depositStep === 'depositing' ? 'bg-gold-accent text-black animate-pulse' :
                          depositStep === 'recording' ? 'bg-green-500 text-white' :
                          'bg-zinc-600 text-zinc-400'
                        }`}>
                          {depositStep === 'recording' ? '!' : '2'}
                        </div>
                        <div className="flex-1">
                          <p className={`text-sm ${depositStep === 'depositing' ? 'text-gold-accent' : 'text-gray-400'}`}>
                            Depositing to Escrow
                          </p>
                          {depositHash && (
                            <a
                              href={`${explorerUrl}/tx/${depositHash}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-400 hover:underline"
                            >
                              {depositHash.slice(0, 10)}...{depositHash.slice(-8)}
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Step 3: Recording */}
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          depositStep === 'recording' ? 'bg-gold-accent text-black animate-pulse' :
                          'bg-zinc-600 text-zinc-400'
                        }`}>
                          3
                        </div>
                        <p className={`text-sm ${depositStep === 'recording' ? 'text-gold-accent' : 'text-gray-400'}`}>
                          Recording Transaction
                        </p>
                      </div>
                    </div>

                    <p className="text-yellow-500 text-xs mt-3">
                      Do not close this window while the transaction is in progress.
                    </p>
                  </motion.div>
                )}

                {/* Buttons */}
                <div className="flex gap-4 pt-6">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-6 py-4 bg-[#E8D5B7] hover:bg-[#E8D5B7]/90 text-black font-bold text-lg rounded-3xl uppercase transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      createGameMutation.isPending ||
                      isDepositPending ||
                      hasInsufficientWallet
                    }
                    className="flex-1 px-6 py-4 bg-[#C9934A] hover:bg-[#C9934A]/90 text-black font-bold text-lg rounded-3xl uppercase transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isDepositPending && depositStep === 'approving' && 'APPROVING...'}
                    {isDepositPending && depositStep === 'depositing' && 'DEPOSITING...'}
                    {isDepositPending && depositStep === 'recording' && 'RECORDING...'}
                    {createGameMutation.isPending && 'CREATING...'}
                    {!isDepositPending && !createGameMutation.isPending && (
                      needsPayment
                        ? 'PAY & CREATE'
                        : 'CREATE GAME'
                    )}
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
                {depositErrorMessage && (
                  <p className="text-red-500 text-sm text-center mt-2">
                    {depositErrorMessage}
                  </p>
                )}
              </form>
              </div>
            </div>
          </motion.div>
        </React.Fragment>
      )}

      {/* Matchmaking Queue Modal */}
      {showMatchmaking && userId && (
        <MatchmakingQueue
          key="matchmaking"
          userId={userId}
          entryFee={gameMode === 'PAID' ? entryFee : 0}
          timeControl={timeControl}
          onCancel={() => {
            setShowMatchmaking(false);
            onClose();
          }}
        />
      )}
    </AnimatePresence>
  );
}
