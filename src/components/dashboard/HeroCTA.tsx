'use client';

import { motion } from 'framer-motion';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { ChessKing, Swords, WalletMinimal } from '@/components/icons';

interface HeroCTAProps {
  isConnected: boolean;
  address?: string;
  balance?: {
    eth: string;
    usdc: string;
  };
  escrowBalance?: string; // Escrow contract balance
  onFindGame: () => void;
}

export function HeroCTA({ isConnected, address, balance, escrowBalance, onFindGame }: HeroCTAProps) {
  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="text-center py-16 px-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mb-8"
        >
          <ChessKing className="w-20 h-20 mx-auto text-gold-accent" size={80} />
        </motion.div>

        <h2 className="text-3xl sm:text-4xl font-bold text-white-primary mb-4">
          Ready to <span className="text-gold-accent">Play?</span>
        </h2>

        <p className="text-white-80 mb-8 max-w-md mx-auto text-sm sm:text-base">
          Connect your wallet to start playing chess matches with real crypto stakes
        </p>

        <ConnectButton.Custom>
          {({ openConnectModal }) => (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={openConnectModal}
              className="px-8 py-4 bg-gold-secondary hover:bg-gold-secondary/90 text-black-primary font-semibold rounded-lg transition-all inline-flex items-center gap-3 shadow-lg"
            >
              <WalletMinimal className="w-5 h-5" />
              Connect Wallet to Play
            </motion.button>
          )}
        </ConnectButton.Custom>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6 }}
      className="relative"
      style={{
        background:
          'radial-gradient(circle at 80% 20%, rgba(240, 174, 88, 0.1) 0%, rgba(33, 33, 35, 1) 100%)',
      }}
    >
      <div className="bg-zinc-900 rounded-2xl p-8 border border-gold-accent/30 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-xl bg-gold-accent/10 text-gold-accent">
              <ChessKing className="w-10 h-10" size={40} />
            </div>
            <div>
              <p className="text-xs text-white-60 mb-1 uppercase tracking-wide">
                Your Wallet
              </p>
              <h2 className="text-2xl font-bold text-white-primary mb-1">
                Welcome back!
              </h2>
              <p className="text-white-60 text-sm">
                {address?.slice(0, 6)}...{address?.slice(-4)}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-white-60 mb-2 uppercase tracking-wide">
              Your Balance
            </p>
            <div className="space-y-1">
              <div className="flex items-center gap-2 sm:justify-end">
                <span className="text-xs text-white-60">Wallet:</span>
                <span className="text-lg font-bold text-gold-accent">
                  {balance?.usdc || '0.00'} USDC
                </span>
              </div>
              <div className="flex items-center gap-2 sm:justify-end">
                <span className="text-xs text-white-60">Escrow:</span>
                <span className="text-lg font-bold text-green-500">
                  {escrowBalance || '0.00'} USDC
                </span>
              </div>
              <p className="text-xs text-white-60 sm:text-right">
                {balance?.eth || '0.00'} ETH
              </p>
            </div>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onFindGame}
          className="w-full px-6 py-4 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-semibold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
        >
          <Swords className="w-5 h-5" />
          Find Game
        </motion.button>

        <p className="text-center text-white-60 text-xs mt-4">
          Ready for your next match? Click above to join the queue.
        </p>
      </div>
    </motion.div>
  );
}
