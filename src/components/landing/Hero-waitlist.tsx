'use client';

import { WaitlistForm } from './WaitlistForm';
import { AnimatedChessboard } from './AnimatedChessboard';
import { motion } from 'framer-motion';
import { ScrollVelocityRow } from '@/components/ui/scroll-based-velocity';

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center px-6 py-12 overflow-hidden bg-black">
      <div className="absolute inset-0 z-0">
        <AnimatedChessboard />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/90"></div>
      </div>

      <div className="absolute top-8 left-0 right-0 z-20 pointer-events-none">
        <ScrollVelocityRow baseVelocity={3}>
          <span className="text-white/20 text-xl md:text-2xl font-bold mx-8">
            CHECKMATE ARENA • CRYPTO CHESS • WIN PRIZES • PLAY & EARN • COMPETE GLOBALLY
          </span>
        </ScrollVelocityRow>
      </div>

      <div className="relative z-10 max-w-2xl mx-auto text-center">
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight"
        >
          <span className="block text-white">Play Chess</span>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="block bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent"
          >
            Earn Prizes
          </motion.span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-lg sm:text-xl text-gray-300 mb-8 leading-relaxed px-4"
        >
          Compete against players or AI in real-time chess matches. Win cryptocurrency prizes based on your skill.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mb-6"
        >
          <WaitlistForm />
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="text-sm text-gray-400"
        >
          Join the waitlist for early access
        </motion.p>
      </div>

      <motion.div
        animate={{
          y: [0, 10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex items-start justify-center p-2">
          <motion.div
            animate={{
              y: [0, 12, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-1.5 h-1.5 bg-white/60 rounded-full"
          />
        </div>
      </motion.div>
    </section>
  );
}
