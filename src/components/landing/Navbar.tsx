'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { WalletMinimal, Menu, X, ChessKing } from '@/components/icons';

const navItems = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Rules', href: '#rules' },
  { label: 'Leaderboard', href: '#leaderboard' },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 border-b border-white-20 bg-black-primary/80 backdrop-blur-md"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <ChessKing className="text-gold-accent" size={36} />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-center flex-1">
            <div className="flex items-center gap-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-4 py-2 text-white-primary hover:text-gold-accent transition-colors text-base font-medium rounded-lg hover:bg-white/5"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Connect Wallet Button (Desktop) */}
          <div className="hidden md:block">
            <button className="flex items-center gap-2 px-6 py-2.5 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-medium rounded-lg transition-all hover:scale-105 active:scale-95 shadow-sm">
              <WalletMinimal size={16} />
              <span>Connect Wallet</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-white-primary hover:text-gold-accent transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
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
            <div className="px-6 py-4 space-y-3">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-4 py-3 text-white-primary hover:text-gold-accent hover:bg-white/5 transition-colors text-base font-medium rounded-lg"
                >
                  {item.label}
                </Link>
              ))}
              <button className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-medium rounded-lg transition-all shadow-sm">
                <WalletMinimal size={16} />
                <span>Connect Wallet</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
