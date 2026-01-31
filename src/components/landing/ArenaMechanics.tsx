'use client';

import { motion } from 'framer-motion';
import {
  SkillBasedMatchmaking,
  InstantSmartPayouts,
  SecureStaking,
} from '@/components/icons';

const features = [
  {
    icon: SkillBasedMatchmaking,
    title: 'Skill-Based Matchmaking',
    description:
      'Proprietary ELO algorithm ensures you only face opponents within your skill bracket. Fair play is guaranteed by on-chain verification.',
  },
  {
    icon: InstantSmartPayouts,
    title: 'Instant Smart Payouts',
    description:
      "No withdrawal delays. Smart contracts automatically distribute the pot to the winner's wallet immediately after checkmate.",
  },
  {
    icon: SecureStaking,
    title: 'Secure Staking',
    description:
      'Stake USDC, ETH, or MATIC with confidence. Our non-custodial protocol is audited by top tier security firms.',
  },
];

export function ArenaMechanics() {
  return (
    <section className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-12 max-w-7xl mx-auto">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-xl mb-8 sm:mb-10"
      >
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold text-white-primary mb-3 sm:mb-4 tracking-tight">
          The Arena Mechanics
        </h2>
        <p className="text-sm sm:text-base text-white-80">
          Built for grandmasters and hustlers alike. Experience the future of
          competitive chess with features designed for trust and speed.
        </p>
      </motion.div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              whileHover={{ scale: 1.02 }}
              className="relative p-4 sm:p-5 lg:p-6 rounded-xl border border-white-60 overflow-hidden group cursor-pointer transition-all"
              style={{
                background:
                  'radial-gradient(circle at 80% 20%, rgba(33, 31, 46, 1) 0%, rgba(33, 33, 35, 1) 100%)',
              }}
            >
              {/* Icon */}
              <div className="mb-4 sm:mb-6">
                <Icon className="w-6 h-6 text-gold-accent" />
              </div>

              {/* Content */}
              <div className="space-y-3 sm:space-y-4">
                <h3 className="text-lg sm:text-xl font-semibold text-white-primary tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-sm text-white-60 leading-5">
                  {feature.description}
                </p>
              </div>

              {/* Hover Effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-gold-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
