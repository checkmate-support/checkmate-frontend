"use client";

import { motion } from "framer-motion";
import { User } from "@/components/icons";

interface LiveStatsCardProps {
  currentPot?: string;
  activeWaitlist?: number;
}

export function LiveStatsCard({
  currentPot = "2,450 USDC",
  activeWaitlist = 1204,
}: LiveStatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="backdrop-blur-sm bg-white/5 border border-white-20 rounded-2xl sm:rounded-3xl p-4 sm:p-5 lg:p-6 shadow-lg"
      style={{
        background:
          "linear-gradient(135deg, rgba(129, 129, 129, 0.08) 0%, rgba(33, 33, 35, 0.8) 100%)",
      }}
    >
      <div className="flex flex-row items-start sm:items-center justify-between gap-4 sm:gap-6">
        {/* Current Pot */}
        <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 flex-1">
          <div className="hidden sm:block p-2 sm:p-2.5 rounded-2xl sm:rounded-3xl bg-transparent">
            <User className="w-5 h-5 sm:w-6 sm:h-6 text-white-primary" />
          </div>
          <div className="flex flex-col gap-1 sm:gap-2 lg:gap-4">
            <p className="text-white-60 text-xs sm:text-sm lg:text-base font-semibold tracking-tight uppercase">
              CURRENT POT
            </p>
            <p className="text-white-primary text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight">
              {currentPot}
            </p>
          </div>
        </div>

        {/* Active Waitlist */}
        <div className="flex flex-col gap-1 sm:gap-2 lg:gap-4 text-right flex-1">
          <p className="text-white-60 text-xs sm:text-sm lg:text-base font-semibold tracking-tight uppercase">
            ACTIVE WAITLIST
          </p>
          <p className="text-white-primary text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight whitespace-nowrap">
            {activeWaitlist.toLocaleString()}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
