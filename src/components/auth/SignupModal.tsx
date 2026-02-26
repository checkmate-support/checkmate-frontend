'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { SignupForm } from './SignupForm';
import { ChessKing } from '@/components/icons';

interface SignupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

export function SignupModal({ isOpen, onClose, onSwitchToLogin }: SignupModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-51 px-4"
          >
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 md:p-10 shadow-2xl">
              {/* Chess Piece Brand Icon */}
              <div className="mb-6 flex justify-center">
                <ChessKing className="w-10 h-10 text-gold-accent" size={40} />
              </div>

              {/* Title */}
              <h2 className="text-3xl md:text-4xl font-bold text-white text-center mb-2">
                Create <span className="text-gold-accent">an</span> account
              </h2>

              {/* Subtitle */}
              <p className="text-gray-400 text-center mb-6">
                Sign up to start competing in chess matches
              </p>

              {/* Signup Form */}
              <SignupForm onSuccess={onClose} onSwitchToLogin={onSwitchToLogin} />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
