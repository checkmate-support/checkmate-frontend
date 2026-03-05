'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { LiveStatsCard } from './LiveStatsCard';
import { LoginModal } from '@/components/auth/LoginModal';
import { SignupModal } from '@/components/auth/SignupModal';
import { WalletMinimal } from '@/components/icons';
import { settingsApi } from '@/lib/api/settings';
import Link from 'next/link';
import Image from 'next/image';

export function Hero() {
  const searchParams = useSearchParams();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);

  // Fetch waitlist status to determine button behavior
  const { data: waitlistEnabled, isLoading: waitlistLoading } = useQuery({
    queryKey: ['waitlistEnabled'],
    queryFn: () => settingsApi.getWaitlistEnabled(),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Auto-open login modal if ?login=true query parameter is present
  useEffect(() => {
    if (searchParams.get('login') === 'true') {
      setIsLoginModalOpen(true);
    }
  }, [searchParams]);

  const handleSwitchToSignup = () => {
    setIsLoginModalOpen(false);
    setIsSignupModalOpen(true);
  };

  const handleSwitchToLogin = () => {
    setIsSignupModalOpen(false);
    setIsLoginModalOpen(true);
  };
  return (
    <section className="relative min-h-screen flex items-center px-4 sm:px-6 lg:px-12 pt-20 sm:pt-24 lg:pt-32 pb-16 sm:pb-20 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-black-primary" />

      {/* Content Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-16 items-center">
          {/* Left Column - Text Content */}
          <div className="flex flex-col gap-6 sm:gap-8">
            {/* Live Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 sm:px-6 py-1.5 bg-black-60 border border-white-20 rounded-full w-fit"
            >
              <div className="w-4 h-4 sm:w-5 sm:h-5 relative flex items-center justify-center">
                <div className="absolute w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <div className="absolute w-2 h-2 bg-green-500 rounded-full animate-ping" />
              </div>
              <span className="text-xs sm:text-sm font-medium text-white-60">
                LIVE ALPHA V1.0
              </span>
            </motion.div>

            {/* Hero Title */}
            <div className="space-y-3 sm:space-y-5">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6 }}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight"
              >
                <div className="text-white-primary">Real Stakes.</div>
                <div
                  className="bg-gradient-to-r from-white-primary to-gold-accent bg-clip-text text-transparent"
                  style={{ WebkitTextFillColor: 'transparent' }}
                >
                  Real Skill.
                </div>
                <div className="text-white-primary">Real Crypto.</div>
              </motion.h1>
            </div>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-base sm:text-lg text-white-80 leading-relaxed max-w-lg"
            >
              Compete in chess matches with real stakes. Your entry fee is locked
              in escrow, and the winner takes the prize pool. Server-validated.
              Transparent. Trustworthy.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="flex flex-col sm:flex-row gap-3 sm:gap-4"
            >
              {waitlistLoading ? (
                <div className="flex items-center gap-2 px-6 py-3 sm:py-3.5 bg-gold-secondary/50 text-black-primary font-medium rounded-lg min-h-[44px]">
                  <WalletMinimal className="w-4 h-4 animate-pulse" />
                  <span>Loading...</span>
                </div>
              ) : waitlistEnabled ? (
                <Link
                  href="#waitlist"
                  className="flex items-center gap-2 px-6 py-3 sm:py-3.5 bg-gold-secondary hover:bg-gold-secondary/90 text-black-primary font-medium rounded-lg transition-all hover:scale-105 active:scale-95 shadow-sm min-h-[44px]"
                >
                  <WalletMinimal className="w-4 h-4" />
                  <span>Join Waitlist</span>
                </Link>
              ) : (
                <button
                  onClick={() => setIsSignupModalOpen(true)}
                  className="flex items-center gap-2 px-6 py-3 sm:py-3.5 bg-gold-secondary hover:bg-gold-secondary/90 text-black-primary font-medium rounded-lg transition-all hover:scale-105 active:scale-95 shadow-sm min-h-[44px]"
                >
                  <WalletMinimal className="w-4 h-4" />
                  <span>Play Now</span>
                </button>
              )}
              <Link
                href="#rules"
                className="px-6 py-3 sm:py-3.5 bg-black-primary hover:bg-white/5 border border-white-20 text-white-primary font-medium rounded-lg transition-all hover:scale-105 active:scale-95 text-center min-h-[44px] flex items-center justify-center"
              >
                Check Rules
              </Link>
            </motion.div>
          </div>

          {/* Right Column - Chess Pieces Image & Stats */}
          <div className="relative mt-8 lg:mt-0">
            {/* Chess Pieces Container */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="relative rounded-xl p-3 sm:p-4"
              style={{
                background:
                  'radial-gradient(circle at 80% 20%, rgba(33, 31, 46, 1) 0%, rgba(33, 33, 35, 1) 100%)',
              }}
            >
              {/* Chess Pieces Image */}
              <div className="aspect-square relative rounded-lg overflow-hidden">
                <Image
                  src="/chess-pieces.png"
                  alt="Chess pieces - King, Knight, Bishop, and Rook"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />
              </div>

              {/* Live Stats Card Overlay */}
              <div className="mt-4 sm:mt-6">
                <LiveStatsCard />
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        animate={{
          y: [0, 10, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-10 hidden sm:block"
      >
        <div className="w-5 h-8 sm:w-6 sm:h-10 border-2 border-white-20 rounded-full flex items-start justify-center p-2">
          <motion.div
            animate={{
              y: [0, 12, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="w-1.5 h-1.5 bg-white-60 rounded-full"
          />
        </div>
      </motion.div>

      {/* Auth Modals */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSwitchToSignup={handleSwitchToSignup}
      />
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
        onSwitchToLogin={handleSwitchToLogin}
      />
    </section>
  );
}
