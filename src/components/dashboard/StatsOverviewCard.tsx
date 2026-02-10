'use client';

import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface StatsOverviewCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  trend?: 'up' | 'down' | 'neutral';
  valueColor?: string;
  delay?: number;
}

export function StatsOverviewCard({
  icon,
  label,
  value,
  trend,
  valueColor = 'text-white-primary',
  delay = 0,
}: StatsOverviewCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6 }}
      whileHover={{ scale: 1.02 }}
      className="bg-zinc-900 rounded-2xl p-6 border border-white-20 transition-all hover:border-gold-accent/50"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-3 rounded-xl bg-gold-accent/10 text-gold-accent">
          {icon}
        </div>
        {trend && (
          <div
            className={`text-sm font-semibold ${
              trend === 'up'
                ? 'text-green-500'
                : trend === 'down'
                ? 'text-red-500'
                : 'text-gray-400'
            }`}
          >
            {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '—'}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <p className="text-sm text-white-60 font-medium uppercase tracking-wide">
          {label}
        </p>
        <p className={`text-2xl sm:text-3xl font-bold ${valueColor}`}>
          {value}
        </p>
      </div>
    </motion.div>
  );
}
