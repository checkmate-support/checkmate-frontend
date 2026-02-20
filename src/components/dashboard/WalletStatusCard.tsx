'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount } from 'wagmi';
import { useBalance } from '@/hooks/useBalance';
import { Wallet, ChevronDown } from '@/components/icons';
import { ArrowDownToLine, AlertTriangle } from 'lucide-react';
import { WithdrawModal } from '@/components/wallet/WithdrawModal';

interface WalletStatusCardProps {
  onConnect?: () => void;
}

export function WalletStatusCard({ onConnect }: WalletStatusCardProps) {
  const { address, isConnected, chain } = useAccount();
  const { backend, escrow, wallet, isLoading } = useBalance();
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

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
          <div className="animate-pulse">
            <div className="h-4 bg-white/10 rounded mb-2" />
            <div className="h-6 bg-white/10 rounded" />
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div>
              <p className="text-xs text-white-60 mb-1">Database Balance</p>
              <p className="text-sm font-bold text-white-primary">
                {backend.usdc || '0.00'} USDC
              </p>
            </div>
            <div>
              <p className="text-xs text-white-60 mb-1">Escrow Balance</p>
              <p className="text-sm font-bold text-gold-accent">
                {escrow.usdc || '0.00'} USDC
              </p>
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1">
                <p className="text-xs text-white-60">Wallet ETH</p>
                {wallet.isEthBalanceLow && (
                  <AlertTriangle className="w-3 h-3 text-red-500" />
                )}
              </div>
              <p className={`text-sm font-bold ${wallet.isEthBalanceLow ? 'text-red-500' : 'text-blue-400'}`}>
                {wallet.ethFormatted || '0.0000 ETH'}
              </p>
            </div>
          </div>

          {/* Low ETH Warning */}
          {wallet.isEthBalanceLow && (
            <div className="mb-3 p-2 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-xs text-red-500 font-medium">
                Low ETH balance. You need ETH for gas fees.{' '}
                <a
                  href="https://www.alchemy.com/faucets/base-sepolia"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-red-400"
                >
                  Get free ETH →
                </a>
              </p>
            </div>
          )}

          {/* Withdraw Button */}
          <button
            onClick={() => setShowWithdrawModal(true)}
            disabled={!escrow.usdc || parseFloat(escrow.usdc) === 0}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gold-accent hover:bg-gold-accent/90 text-black-primary text-sm font-semibold rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
          >
            <ArrowDownToLine className="w-4 h-4" />
            Withdraw from Escrow
          </button>
        </>
      )}

      {/* Withdraw Modal */}
      <WithdrawModal
        open={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        escrowBalance={escrow.usdc || '0'}
      />
    </motion.div>
  );
}
