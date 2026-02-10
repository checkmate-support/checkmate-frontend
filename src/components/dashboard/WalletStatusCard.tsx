'use client';

import { motion } from 'framer-motion';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useBalance } from '@/hooks/useBalance';
import { Wallet, ChevronDown } from '@/components/icons';

interface WalletStatusCardProps {
  onConnect?: () => void;
}

export function WalletStatusCard({ onConnect }: WalletStatusCardProps) {
  const { address, isConnected, chain } = useAccount();
  const { backend, isLoading } = useBalance();

  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="bg-zinc-900 rounded-2xl p-6 border border-white-20"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-gold-accent/10 text-gold-accent">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white-primary">
                Wallet Not Connected
              </p>
              <p className="text-xs text-white-60">
                Connect to view balance and play
              </p>
            </div>
          </div>
          <ConnectButton.Custom>
            {({ openConnectModal }) => (
              <button
                onClick={openConnectModal}
                className="px-4 py-2 bg-gold-accent hover:bg-gold-accent/90 text-black-primary text-sm font-semibold rounded-lg transition-all hover:scale-105 active:scale-95"
              >
                Connect
              </button>
            )}
          </ConnectButton.Custom>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.6 }}
      className="bg-zinc-900 rounded-2xl p-6 border border-gold-accent/50"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-gold-accent/10 text-gold-accent">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white-primary">
              {address?.slice(0, 6)}...{address?.slice(-4)}
            </p>
            <p className="text-xs text-white-60">
              {chain?.name || 'Base Sepolia'}
            </p>
          </div>
        </div>
        <ConnectButton.Custom>
          {({ openAccountModal }) => (
            <button
              onClick={openAccountModal}
              className="p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              <ChevronDown className="w-4 h-4 text-white-60" />
            </button>
          )}
        </ConnectButton.Custom>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          <div className="animate-pulse">
            <div className="h-4 bg-white/10 rounded mb-2" />
            <div className="h-6 bg-white/10 rounded" />
          </div>
          <div className="animate-pulse">
            <div className="h-4 bg-white/10 rounded mb-2" />
            <div className="h-6 bg-white/10 rounded" />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-white-60 mb-1">ETH Balance</p>
            <p className="text-lg font-bold text-white-primary">
              {backend.eth || '0.00'}
            </p>
          </div>
          <div>
            <p className="text-xs text-white-60 mb-1">USDC Balance</p>
            <p className="text-lg font-bold text-gold-accent">
              {backend.usdc || '0.00'}
            </p>
          </div>
        </div>
      )}
    </motion.div>
  );
}
