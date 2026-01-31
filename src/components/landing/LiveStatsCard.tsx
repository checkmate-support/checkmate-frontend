'use client';

import { motion } from 'framer-motion';
import { User } from '@/components/icons';

interface LiveStatsCardProps {
  currentPot?: string;
  activePlayers?: number;
}

export function LiveStatsCard({
  currentPot = '2,450 USDC',
  activePlayers = 1204,
}: LiveStatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="backdrop-blur-sm bg-white/5 border border-white-20 rounded-3xl p-6 shadow-lg"
      style={{
        background:
          'linear-gradient(135deg, rgba(129, 129, 129, 0.08) 0%, rgba(33, 33, 35, 0.8) 100%)',
      }}
    >
      <div className="flex items-center justify-between gap-6">
        {/* Current Pot */}
        <div className="flex items-center gap-6">
          <div className="p-2.5 rounded-3xl bg-transparent">
            <User size={24} className="text-white-primary" />
          </div>
          <div className="flex flex-col gap-4">
            <p className="text-white-60 text-2xl font-semibold tracking-tight">
              CURRENT POT
            </p>
            <p className="text-white-primary text-2xl font-semibold tracking-tight">
              {currentPot}
            </p>
          </div>
        </div>

        {/* Active Players */}
        <div className="flex flex-col gap-4 text-right">
          <p className="text-white-60 text-2xl font-semibold tracking-tight">
            ACTIVE PLAYERS
          </p>
          <p className="text-white-primary text-2xl font-semibold tracking-tight whitespace-nowrap">
            {activePlayers.toLocaleString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
