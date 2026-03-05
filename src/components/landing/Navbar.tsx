'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { WalletMinimal, Menu, X, ChessKing } from '@/components/icons';
import { LoginModal } from '@/components/auth/LoginModal';
import { SignupModal } from '@/components/auth/SignupModal';
import { settingsApi } from '@/lib/api/settings';

const navItems = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Rules', href: '#rules' },
  { label: 'Leaderboard', href: '#leaderboard' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false);

  // Fetch waitlist status to determine button behavior
  const { data: waitlistEnabled, isLoading: waitlistLoading } = useQuery({
    queryKey: ['waitlistEnabled'],
    queryFn: () => settingsApi.getWaitlistEnabled(),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const handleSwitchToSignup = () => {
    setIsLoginModalOpen(false);
    setIsSignupModalOpen(true);
  };

  const handleSwitchToLogin = () => {
    setIsSignupModalOpen(false);
    setIsLoginModalOpen(true);
  };

  return (
    <>
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white-20 bg-black-primary/80 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-12">
        <div className="flex h-16 sm:h-18 lg:h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <ChessKing className="text-gold-accent w-8 h-8 sm:w-9 sm:h-9" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 text-white-primary hover:text-gold-accent transition-colors text-sm lg:text-base font-medium rounded-lg hover:bg-white/5"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Play Now Button (Desktop) */}
          <div className="hidden md:block">
            {waitlistLoading ? (
              <div className="flex items-center gap-2 px-5 sm:px-6 py-2.5 bg-gold-accent/50 text-black-primary font-medium text-sm rounded-lg">
                <WalletMinimal className="w-4 h-4 animate-pulse" />
                <span>Loading...</span>
              </div>
            ) : waitlistEnabled ? (
              <Link
                href="#waitlist"
                className="flex items-center gap-2 px-5 sm:px-6 py-2.5 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-medium text-sm rounded-lg transition-all hover:scale-105 active:scale-95 shadow-sm"
              >
                <WalletMinimal className="w-4 h-4" />
                <span>Join Waitlist</span>
              </Link>
            ) : (
              <button
                onClick={() => setIsSignupModalOpen(true)}
                className="flex items-center gap-2 px-5 sm:px-6 py-2.5 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-medium text-sm rounded-lg transition-all hover:scale-105 active:scale-95 shadow-sm"
              >
                <WalletMinimal className="w-4 h-4" />
                <span>Play Now</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white-primary hover:text-gold-accent transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-white-20 bg-black-primary/95 backdrop-blur-lg"
          >
            <div className="px-4 sm:px-6 py-4 space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 text-white-primary hover:text-gold-accent hover:bg-white/5 transition-colors text-base font-medium rounded-lg min-h-[44px] flex items-center"
                >
                  {item.label}
                </Link>
              ))}
              {waitlistLoading ? (
                <div className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent/50 text-black-primary font-medium rounded-lg min-h-[44px]">
                  <WalletMinimal className="w-4 h-4 animate-pulse" />
                  <span>Loading...</span>
                </div>
              ) : waitlistEnabled ? (
                <Link
                  href="#waitlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-medium rounded-lg transition-all shadow-sm min-h-[44px]"
                >
                  <WalletMinimal className="w-4 h-4" />
                  <span>Join Waitlist</span>
                </Link>
              ) : (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsSignupModalOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-medium rounded-lg transition-all shadow-sm min-h-[44px]"
                >
                  <WalletMinimal className="w-4 h-4" />
                  <span>Play Now</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>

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
    </>
  );
}
