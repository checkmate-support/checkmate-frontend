"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChessKing, Swords } from "@/components/icons";
import { ArrowDownToLine } from "lucide-react";
import { WithdrawModal } from "@/components/wallet/WithdrawModal";

interface HeroCTAProps {
  username: string;
  usdcBalance: string;
  escrowBalance?: string;
  isConnected?: boolean;
  address?: string;
  onFindGame: () => void;
  onConnectWallet?: () => void;
}

export function HeroCTA({
  username,
  usdcBalance,
  escrowBalance,
  isConnected,
  address,
  onFindGame,
  onConnectWallet,
}: HeroCTAProps) {
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const escrowBalanceNum = parseFloat(escrowBalance || "0");
  const hasEscrowBalance = escrowBalanceNum > 0;

  return (
    <>
      {/* Mobile Design (Figma) */}
      <div className="block md:hidden">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-black border-2 border-[#F0AE58] rounded-xl p-5 w-full max-w-[358px] mx-auto"
          style={{
            boxShadow:
              "inset -8px -4px 4px 0px rgba(0,0,0,0.25), inset 12px 6px 4px 0px rgba(0,0,0,0.25)",
          }}
        >
          {/* Header Row */}
          <div className="flex items-start gap-1 mb-2">
            {/* Logo */}
            <div className="shrink-0">
              <ChessKing className="w-9 h-9 text-[#F0AE58]" size={36} />
            </div>

            {/* Welcome Text */}
            <div className="flex-1 flex flex-col gap-0.5 justify-center">
              <p className="text-[#666] text-[12px] leading-[16px] font-lato font-normal">
                YOUR WALLET
              </p>
              <p className="text-white text-[18px] leading-[27px] font-lato font-medium">
                Welcome back!
              </p>
            </div>

            {/* Balance Info or Connect Wallet */}
            <div className="flex flex-col gap-0.5 items-end">
              {!isConnected ? (
                <>
                  <p className="text-[#666] text-[12px] leading-[16px] font-lato font-normal text-right">
                    Wallet Status
                  </p>
                  <button
                    onClick={onConnectWallet}
                    className="bg-[#F0AE58] hover:bg-[#F0AE58]/90 px-3 py-1 rounded-full transition-all"
                  >
                    <span className="text-[#212123] text-[14px] leading-[20px] font-lato font-semibold">
                      Connect Wallet
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[#666] text-[12px] leading-[16px] font-lato font-normal text-right">
                    Your balance
                  </p>
                  <div className="bg-[#525252] px-2 py-0.5 rounded-full flex items-center gap-1">
                    <svg
                      width="12"
                      height="12"
                      viewBox="0 0 12 12"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <circle
                        cx="6"
                        cy="6"
                        r="5.375"
                        stroke="#ECECEC"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M6 2.5V9.5M8.5 4H5.25C4.83579 4 4.5 4.33579 4.5 4.75C4.5 5.16421 4.83579 5.5 5.25 5.5H6.75C7.16421 5.5 7.5 5.83579 7.5 6.25C7.5 6.66421 7.16421 7 6.75 7H4.5"
                        stroke="#ECECEC"
                        strokeWidth="1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-[#ECECEC] text-[18px] leading-[27px] font-lato font-medium">
                      ${usdcBalance}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2">
            {/* Find Game Button */}
            <button
              onClick={onFindGame}
              className="w-full bg-[#ECE6C5] hover:bg-[#ECE6C5]/90 text-[#212123] font-lato font-medium text-[16px] leading-[24px] py-2.5 px-6 rounded-full transition-all min-h-[40px]"
            >
              FIND A GAME
            </button>

            {/* Withdraw Button - Always visible, disabled if no balance */}
            <button
              onClick={() => setShowWithdrawModal(true)}
              disabled={!hasEscrowBalance}
              className="w-full bg-[#525252] hover:bg-[#525252]/90 text-[#ECECEC] font-lato font-medium text-[14px] leading-[24px] py-2 px-6 rounded-full transition-all min-h-[36px] flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#525252]"
            >
              <ArrowDownToLine className="w-4 h-4" />
              {hasEscrowBalance
                ? `WITHDRAW ${escrowBalance} USDC`
                : "WITHDRAW FROM ESCROW"}
            </button>
          </div>
        </motion.div>
      </div>

      {/* Desktop Design (Custom Enhanced) */}
      <div className="hidden md:block">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="relative"
          style={{
            background:
              "radial-gradient(circle at 80% 20%, rgba(240, 174, 88, 0.1) 0%, rgba(33, 33, 35, 1) 100%)",
          }}
        >
          <div className="bg-zinc-900 rounded-2xl p-8 border border-gold-accent/30 shadow-2xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-6">
              {/* Left: Logo + Welcome */}
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-xl bg-gold-accent/10 text-gold-accent">
                  <ChessKing className="w-10 h-10" size={40} />
                </div>
                <div>
                  <p className="text-xs text-white-60 mb-1 uppercase tracking-wide">
                    Your Wallet
                  </p>
                  <h2 className="text-2xl font-bold text-white-primary mb-1">
                    Welcome back, {username}!
                  </h2>
                  {isConnected && address && (
                    <p className="text-white-60 text-sm">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </p>
                  )}
                </div>
              </div>

              {/* Right: Balance Info or Connect Wallet */}
              <div className="text-left sm:text-right">
                {!isConnected ? (
                  <>
                    <p className="text-xs text-white-60 mb-2 uppercase tracking-wide">
                      Wallet Status
                    </p>
                    <button
                      onClick={onConnectWallet}
                      className="px-6 py-2.5 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-semibold rounded-lg transition-all shadow-lg"
                    >
                      Connect Wallet
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs text-white-60 mb-2 uppercase tracking-wide">
                      Your Balance
                    </p>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 sm:justify-end">
                        <span className="text-xs text-white-60">Wallet:</span>
                        <span className="text-lg font-bold text-gold-accent">
                          {usdcBalance} USDC
                        </span>
                      </div>
                      {escrowBalance && (
                        <div className="flex items-center gap-2 sm:justify-end">
                          <span className="text-xs text-white-60">Escrow:</span>
                          <span className="text-lg font-bold text-green-500">
                            {escrowBalance} USDC
                          </span>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {/* Find Game Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onFindGame}
                className="w-full px-6 py-4 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-semibold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <Swords className="w-5 h-5" />
                Find Game
              </motion.button>

              {/* Withdraw Button - Always visible, disabled if no balance */}
              <motion.button
                whileHover={{ scale: hasEscrowBalance ? 1.02 : 1 }}
                whileTap={{ scale: hasEscrowBalance ? 0.98 : 1 }}
                onClick={() => setShowWithdrawModal(true)}
                disabled={!hasEscrowBalance}
                className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-green-600"
              >
                <ArrowDownToLine className="w-5 h-5" />
                {hasEscrowBalance
                  ? `Withdraw ${escrowBalance} USDC from Escrow`
                  : "Withdraw from Escrow (No Balance)"}
              </motion.button>
            </div>

            <p className="text-center text-white-60 text-xs mt-4">
              {hasEscrowBalance
                ? "Withdraw your winnings or find your next match!"
                : "Win games to earn USDC in escrow. Ready for your next match?"}
            </p>
          </div>
        </motion.div>
      </div>

      {/* Withdraw Modal */}
      <WithdrawModal
        open={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        escrowBalance={escrowBalance || "0"}
      />
    </>
  );
}
