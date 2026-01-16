'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { waitlistApi } from '@/lib/api/waitlist';
import { motion } from 'framer-motion';

export function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: (email: string) => waitlistApi.join({ email }),
    onSuccess: () => {
      setSuccess(true);
      setEmail('');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      mutation.mutate(email);
    }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto p-6 bg-green-500/10 border-2 border-green-500 rounded-2xl backdrop-blur-sm"
      >
        <p className="text-green-400 text-center font-medium text-lg">
          Thanks for joining! We will notify you when we launch.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col gap-3">
        <motion.input
          whileFocus={{ scale: 1.01 }}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
          className="w-full px-6 py-4 text-base bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-2xl text-white placeholder:text-gray-400 focus:outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all"
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={mutation.isPending}
          className="relative w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-base rounded-2xl font-semibold overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-shadow"
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-500"
            initial={{ x: '-100%' }}
            whileHover={{ x: '100%' }}
            transition={{ duration: 0.6 }}
          />
          <span className="relative z-10">
            {mutation.isPending ? 'Joining...' : 'Join Waitlist'}
          </span>
        </motion.button>
      </div>
      {mutation.isError && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-red-400 text-sm text-center"
        >
          {mutation.error instanceof Error ? mutation.error.message : 'Failed to join waitlist'}
        </motion.p>
      )}
    </form>
  );
}
