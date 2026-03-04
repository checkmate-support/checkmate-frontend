'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api/auth';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ChessKing } from '@/components/icons';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: () => authApi.forgotPassword(email),
    onSuccess: () => {
      setSuccess(true);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      mutation.mutate();
    }
  };

  if (success) {
    return (
      <section className="relative min-h-screen flex items-center justify-center px-4 py-12 bg-black">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <div className="mb-4 text-gold-accent text-5xl">✓</div>
          <h3 className="text-xl font-semibold text-white mb-2">
            Check your email
          </h3>
          <p className="text-gray-400 mb-6">
            If an account exists for {email}, you will receive a password reset
            link shortly.
          </p>
          <Link
            href="/?login=true"
            className="text-gold-accent hover:text-gold-accent/80 font-medium underline"
          >
            Back to login
          </Link>
        </motion.div>
      </section>
    );
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 py-12 bg-black">
      <div className="relative z-10 w-full max-w-md mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mb-8 flex justify-center"
        >
          <ChessKing className="w-12 h-12 text-gold-accent" size={48} />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-bold text-white text-center mb-3"
        >
          Reset <span className="text-gold-accent">Password</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-gray-400 text-center mb-8"
        >
          Enter your email to receive a password reset link
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 md:p-10 shadow-2xl"
        >
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-400 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-6 py-4 bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={mutation.isPending}
              className="w-full px-6 py-4 bg-gradient-to-r from-gold-accent to-gold-secondary text-black-primary rounded-lg font-semibold disabled:opacity-50 shadow-lg hover:shadow-xl uppercase"
            >
              {mutation.isPending ? 'Sending...' : 'Send Reset Link'}
            </motion.button>

            {mutation.isError && (
              <p className="mt-3 text-red-400 text-sm text-center">
                {(mutation.error as any)?.response?.data?.message ||
                  'Failed to send reset link'}
              </p>
            )}

            <div className="mt-6 text-center">
              <Link
                href="/?login=true"
                className="text-sm text-gold-accent hover:text-gold-accent/80"
              >
                Back to login
              </Link>
            </div>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
