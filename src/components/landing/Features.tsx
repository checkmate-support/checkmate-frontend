'use client';

import { motion } from 'framer-motion';

const features = [
  {
    title: 'AI Opponent',
    description: 'Practice against Stockfish engine with adjustable difficulty levels',
    stat: '10 Levels',
    gradient: 'from-purple-500/20 to-pink-500/20',
    borderGradient: 'from-purple-500 to-pink-500',
    size: 'large',
    icon: (
      <svg className="w-12 h-12" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="8" y="8" width="48" height="48" rx="8" stroke="url(#grad1)" strokeWidth="2.5"/>
        <circle cx="24" cy="24" r="6" fill="url(#grad1)"/>
        <circle cx="40" cy="40" r="6" fill="url(#grad1)"/>
        <path d="M24 24L40 40M40 24L24 40" stroke="url(#grad1)" strokeWidth="2.5" strokeLinecap="round"/>
        <defs>
          <linearGradient id="grad1" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#a855f7"/>
            <stop offset="100%" stopColor="#ec4899"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    title: 'PvP Matches',
    description: 'Compete globally in real-time skill-based chess games',
    stat: '1000+ Players',
    gradient: 'from-blue-500/20 to-cyan-500/20',
    borderGradient: 'from-blue-500 to-cyan-500',
    size: 'large',
    icon: (
      <svg className="w-12 h-12" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="10" stroke="url(#grad2)" strokeWidth="2.5"/>
        <circle cx="40" cy="40" r="10" stroke="url(#grad2)" strokeWidth="2.5"/>
        <path d="M24 34c0 4 0 8 8 8s8-4 8-8" stroke="url(#grad2)" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="24" cy="24" r="3" fill="url(#grad2)"/>
        <circle cx="40" cy="40" r="3" fill="url(#grad2)"/>
        <defs>
          <linearGradient id="grad2" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#3b82f6"/>
            <stop offset="100%" stopColor="#06b6d4"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    title: 'Instant Payouts',
    description: 'Withdraw your crypto winnings instantly',
    stat: 'No Delay',
    gradient: 'from-emerald-500/20 to-teal-500/20',
    borderGradient: 'from-emerald-500 to-teal-500',
    size: 'small',
    icon: (
      <svg className="w-10 h-10" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 8L38 24H54L42 34L48 50L32 40L16 50L22 34L10 24H26L32 8Z" fill="url(#grad3)"/>
        <circle cx="32" cy="34" r="8" fill="url(#grad3)" opacity="0.5"/>
        <defs>
          <linearGradient id="grad3" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#10b981"/>
            <stop offset="100%" stopColor="#14b8a6"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    title: 'Blockchain Security',
    description: 'All transactions secured on-chain',
    stat: '100% Safe',
    gradient: 'from-orange-500/20 to-red-500/20',
    borderGradient: 'from-orange-500 to-red-500',
    size: 'small',
    icon: (
      <svg className="w-10 h-10" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M32 8L48 16V32C48 44 40 52 32 56C24 52 16 44 16 32V16L32 8Z" stroke="url(#grad4)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 32L30 38L40 26" stroke="url(#grad4)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <defs>
          <linearGradient id="grad4" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#f97316"/>
            <stop offset="100%" stopColor="#ef4444"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    title: 'Low Entry Fees',
    description: 'Start playing from just $5',
    stat: 'From $5',
    gradient: 'from-violet-500/20 to-purple-500/20',
    borderGradient: 'from-violet-500 to-purple-500',
    size: 'small',
    icon: (
      <svg className="w-10 h-10" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="20" stroke="url(#grad5)" strokeWidth="2.5"/>
        <path d="M32 20V44M32 20C27 20 23 23 23 27C23 31 27 33 32 33M32 20C37 20 41 23 41 27C41 31 37 33 32 33M32 44C27 44 23 41 23 37C23 33 27 31 32 31M32 44C37 44 41 41 41 37C41 33 37 31 32 31" stroke="url(#grad5)" strokeWidth="2.5" strokeLinecap="round"/>
        <defs>
          <linearGradient id="grad5" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#8b5cf6"/>
            <stop offset="100%" stopColor="#a855f7"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
  {
    title: 'Fair Play',
    description: 'Server-authoritative validation prevents cheating',
    stat: '0 Tolerance',
    gradient: 'from-pink-500/20 to-rose-500/20',
    borderGradient: 'from-pink-500 to-rose-500',
    size: 'small',
    icon: (
      <svg className="w-10 h-10" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="20" stroke="url(#grad6)" strokeWidth="2.5"/>
        <path d="M32 16V32L42 42" stroke="url(#grad6)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="32" cy="32" r="3" fill="url(#grad6)"/>
        <defs>
          <linearGradient id="grad6" x1="0" y1="0" x2="64" y2="64">
            <stop offset="0%" stopColor="#ec4899"/>
            <stop offset="100%" stopColor="#f43f5e"/>
          </linearGradient>
        </defs>
      </svg>
    ),
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

export function Features() {
  return (
    <section className="relative py-20 px-6 bg-black overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-black via-zinc-950 to-black"></div>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-100px' }}
        className="relative z-10 max-w-7xl mx-auto"
      >
        <motion.div variants={item} className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Why Checkmate Arena
          </h2>
          <p className="text-gray-400 text-lg">
            The ultimate platform for competitive chess gaming
          </p>
        </motion.div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              variants={item}
              whileHover={{
                scale: 1.02,
                transition: { duration: 0.2 }
              }}
              className={`group relative rounded-2xl overflow-hidden ${
                feature.size === 'large'
                  ? 'lg:col-span-2 lg:row-span-2'
                  : 'lg:col-span-1'
              }`}
            >
              {/* Background gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-50 group-hover:opacity-100 transition-opacity duration-500`}></div>

              {/* Border gradient */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.borderGradient} opacity-20 blur-xl`}></div>
              </div>

              {/* Card content */}
              <div className={`relative h-full bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 group-hover:border-transparent rounded-2xl ${
                feature.size === 'large' ? 'p-8 md:p-10' : 'p-6 md:p-8'
              }`}>
                {/* Icon */}
                <div className="mb-6">
                  <motion.div
                    whileHover={{ rotate: 5, scale: 1.1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    {feature.icon}
                  </motion.div>
                </div>

                {/* Content */}
                <div className="space-y-3">
                  <div className="inline-block px-3 py-1 bg-white/5 backdrop-blur-sm border border-white/10 rounded-full">
                    <span className="text-xs font-medium text-gray-300">
                      {feature.stat}
                    </span>
                  </div>

                  <h3 className={`font-bold text-white ${
                    feature.size === 'large' ? 'text-2xl md:text-3xl' : 'text-xl'
                  }`}>
                    {feature.title}
                  </h3>

                  <p className={`text-gray-400 leading-relaxed ${
                    feature.size === 'large' ? 'text-base md:text-lg' : 'text-sm'
                  }`}>
                    {feature.description}
                  </p>
                </div>

                {/* Decorative element */}
                <div className={`absolute ${
                  feature.size === 'large' ? '-bottom-8 -right-8 w-32 h-32' : '-bottom-4 -right-4 w-20 h-20'
                } bg-gradient-to-br ${feature.borderGradient} opacity-10 rounded-full blur-2xl group-hover:opacity-30 transition-opacity duration-500`}></div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
