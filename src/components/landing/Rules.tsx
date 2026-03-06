'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Shield, Coins, Eye, Trophy } from 'lucide-react';

const rulesData = [
  {
    category: 'Chess Rules',
    icon: Trophy,
    rules: [
      'Standard FIDE chess rules apply to all matches',
      'Touch-move rule is enforced during gameplay',
      'Time controls: 3, 5, 10, or 30 minute options',
      'Draw by agreement, stalemate, threefold repetition, or 50-move rule',
      'All moves must be legal according to chess rules',
    ],
  },
  {
    category: 'Platform Rules',
    icon: Shield,
    rules: [
      'All moves are validated server-side for integrity',
      'Entry fees are locked in blockchain smart contract escrow',
      'Games are recorded and can be reviewed for disputes',
      'Winner is determined automatically when game ends',
      'Prize distribution happens instantly via smart contract',
    ],
  },
  {
    category: 'Entry Fees & Prizes',
    icon: Coins,
    rules: [
      'Entry fee options: $3, $10, $15 USDC (configurable by admin)',
      'Winner receives total prize pool minus platform fee',
      'Platform fee: 5% of total pot (configurable)',
      'Example: $10 + $10 game = $19 to winner, $1 platform fee',
      'Invite code users may be exempt from platform fees',
    ],
  },
  {
    category: 'Fair Play Policy',
    icon: Eye,
    rules: [
      'Chess engine assistance is strictly prohibited',
      'Suspicious patterns are flagged and reviewed automatically',
      'Violations result in match forfeiture and account suspension',
      'Repeated cheating leads to permanent ban',
      'All disputes are reviewed by platform administrators',
    ],
  },
];

export function Rules() {
  return (
    <section
      id="rules"
      className="py-12 sm:py-16 lg:py-20 px-4 sm:px-6 lg:px-12 bg-black-primary"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-8 sm:mb-12"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
            Platform{' '}
            <span className="bg-gradient-to-r from-brand-purple to-brand-purple-light bg-clip-text text-transparent">
              Rules
            </span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-white-60 max-w-2xl mx-auto">
            Fair play, transparent rules, and secure escrow. Read our complete policies below.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {rulesData.map((section, index) => {
            const IconComponent = section.icon;
            return (
              <motion.div
                key={section.category}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="relative p-6 sm:p-8 rounded-2xl border border-white-20 bg-gradient-to-br from-black-secondary/50 to-black-primary/50 backdrop-blur-sm hover:border-brand-purple/50 transition-all duration-300"
              >
                {/* Icon Badge */}
                <div className="flex items-center gap-3 mb-4 sm:mb-6">
                  <div className="p-2.5 sm:p-3 rounded-xl bg-gradient-to-br from-brand-purple/20 to-brand-purple-light/20 border border-brand-purple/30">
                    <IconComponent className="w-5 h-5 sm:w-6 sm:h-6 text-brand-purple" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white-primary">
                    {section.category}
                  </h3>
                </div>

                {/* Rules List */}
                <ul className="space-y-2.5 sm:space-y-3">
                  {section.rules.map((rule, ruleIndex) => (
                    <li
                      key={ruleIndex}
                      className="flex items-start gap-2.5 sm:gap-3 text-xs sm:text-sm text-white-80"
                    >
                      <div className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-purple flex-shrink-0" />
                      <span className="leading-relaxed">{rule}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </div>

        {/* Legal Links */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 sm:mt-12 text-center"
        >
          <p className="text-xs sm:text-sm text-white-60 mb-3 sm:mb-4">
            For complete legal information, please review our policies:
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <Link
              href="/terms"
              className="text-xs sm:text-sm text-brand-purple hover:text-brand-purple-light transition-colors underline"
            >
              Terms of Service
            </Link>
            <span className="text-white-40">•</span>
            <Link
              href="/privacy"
              className="text-xs sm:text-sm text-brand-purple hover:text-brand-purple-light transition-colors underline"
            >
              Privacy Policy
            </Link>
            <span className="text-white-40">•</span>
            <Link
              href="/competition-policy"
              className="text-xs sm:text-sm text-brand-purple hover:text-brand-purple-light transition-colors underline"
            >
              Competition Policy
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
