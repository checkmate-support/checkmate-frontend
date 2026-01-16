'use client';

import { motion } from 'framer-motion';

const steps = [
  {
    step: '1',
    title: 'Connect Wallet',
    description: 'Link your crypto wallet using MetaMask, Coinbase, or WalletConnect',
    badge: '2 seconds',
    gradient: 'from-purple-600 to-purple-400',
    glowColor: 'purple-500',
    icon: (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" stroke="white" strokeWidth="2" opacity="0.2"/>
        <path d="M32 8C18.745 8 8 18.745 8 32s10.745 24 24 24 24-10.745 24-24S45.255 8 32 8z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M8 32h48M32 8c-5.523 0-10 10.745-10 24s4.477 24 10 24 10-10.745 10-24S37.523 8 32 8z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="32" cy="32" r="4" fill="white"/>
      </svg>
    ),
  },
  {
    step: '2',
    title: 'Deposit Funds',
    description: 'Add ETH, USDC, or USDT to your gaming balance securely',
    badge: 'Min $5',
    gradient: 'from-pink-600 to-pink-400',
    glowColor: 'pink-500',
    icon: (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" stroke="white" strokeWidth="2" opacity="0.2"/>
        <circle cx="32" cy="32" r="24" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M32 20v24M32 20c-4.418 0-8 2.686-8 6s3.582 6 8 6M32 20c4.418 0 8 2.686 8 6s-3.582 6-8 6m0 12c-4.418 0-8-2.686-8-6s3.582-6 8-6m0 12c4.418 0 8-2.686 8-6s-3.582-6-8-6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    step: '3',
    title: 'Play Chess',
    description: 'Choose to play against AI or find a PvP match with real money stakes',
    badge: 'Real-time',
    gradient: 'from-blue-600 to-blue-400',
    glowColor: 'blue-500',
    icon: (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" stroke="white" strokeWidth="2" opacity="0.2"/>
        <circle cx="32" cy="32" r="24" stroke="white" strokeWidth="2.5"/>
        <path d="M28 22l16 10-16 10V22z" fill="white" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    step: '4',
    title: 'Win Rewards',
    description: 'Beat your opponent and claim cryptocurrency prizes instantly',
    badge: 'Instant payout',
    gradient: 'from-emerald-600 to-emerald-400',
    glowColor: 'emerald-500',
    icon: (
      <svg className="w-16 h-16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="32" cy="32" r="28" stroke="white" strokeWidth="2" opacity="0.2"/>
        <path d="M32 8l4 12h12l-10 8 4 12-10-8-10 8 4-12-10-8h12l4-12z" fill="white" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
        <circle cx="32" cy="32" r="6" fill="white" opacity="0.3"/>
      </svg>
    ),
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: 'easeOut',
    },
  },
};

const lineVariant = {
  hidden: { scaleX: 0 },
  show: {
    scaleX: 1,
    transition: {
      duration: 0.8,
      ease: 'easeInOut',
    },
  },
};

export function HowItWorks() {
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
        <motion.div variants={item} className="text-center mb-20">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            How It Works
          </h2>
          <p className="text-gray-400 text-lg">
            Get started in 4 simple steps
          </p>
        </motion.div>

        {/* Desktop Horizontal Timeline */}
        <div className="hidden lg:block">
          <div className="relative">
            {/* Connecting Line */}
            <div className="absolute top-20 left-0 right-0 h-0.5 bg-zinc-800">
              <motion.div
                variants={lineVariant}
                className="h-full bg-gradient-to-r from-purple-500 via-pink-500 via-blue-500 to-emerald-500 origin-left"
              />
            </div>

            {/* Steps */}
            <div className="grid grid-cols-4 gap-8">
              {steps.map((step, index) => (
                <motion.div
                  key={index}
                  variants={item}
                  className="relative group"
                >
                  {/* Icon Circle */}
                  <div className="relative mx-auto w-40 h-40 mb-6">
                    <div className={`absolute inset-0 bg-gradient-to-br ${step.gradient} rounded-full blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500`}></div>
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                      className={`relative w-full h-full bg-gradient-to-br ${step.gradient} rounded-full flex items-center justify-center shadow-lg shadow-${step.glowColor}/20 group-hover:shadow-${step.glowColor}/40 transition-shadow duration-300`}
                    >
                      <div className="text-white">
                        {step.icon}
                      </div>
                      <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-black border-2 border-zinc-700 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {step.step}
                      </div>
                    </motion.div>
                  </div>

                  {/* Content */}
                  <div className="text-center">
                    <div className="inline-block mb-3 px-3 py-1 bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-full">
                      <span className="text-xs text-gray-400 font-medium">
                        {step.badge}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:bg-clip-text group-hover:from-white group-hover:to-gray-400 transition-all duration-300">
                      {step.title}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Arrow (except last item) */}
                  {index < steps.length - 1 && (
                    <div className="absolute top-20 -right-4 text-zinc-700 hidden xl:block">
                      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Vertical Timeline */}
        <div className="lg:hidden space-y-8">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              variants={item}
              className="relative group flex gap-6"
            >
              {/* Left side - Icon */}
              <div className="relative flex-shrink-0">
                <div className={`absolute inset-0 bg-gradient-to-br ${step.gradient} rounded-full blur-lg opacity-0 group-hover:opacity-60 transition-opacity duration-500`}></div>
                <motion.div
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className={`relative w-20 h-20 bg-gradient-to-br ${step.gradient} rounded-full flex items-center justify-center shadow-lg`}
                >
                  <div className="text-white">
                    {step.icon}
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-black border-2 border-zinc-700 rounded-full flex items-center justify-center text-white font-bold text-xs">
                    {step.step}
                  </div>
                </motion.div>

                {/* Vertical Line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-10 top-20 bottom-0 w-0.5 bg-zinc-800 -mb-8">
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.2 }}
                      className={`h-full bg-gradient-to-b ${step.gradient} origin-top`}
                    />
                  </div>
                )}
              </div>

              {/* Right side - Content */}
              <div className="flex-1 pt-2">
                <div className="inline-block mb-2 px-3 py-1 bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 rounded-full">
                  <span className="text-xs text-gray-400 font-medium">
                    {step.badge}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-gray-400 text-sm leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>        
      </motion.div>
    </section>
  );
}
