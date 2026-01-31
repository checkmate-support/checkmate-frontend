'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { waitlistApi } from '@/lib/api/waitlist';
import { motion } from 'framer-motion';
import { Mail } from '@/components/icons';

export function WaitlistSection() {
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

  return (
    <section className="py-20 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="border border-white-20 rounded-[32px] px-8 lg:px-48 py-20"
          style={{
            background:
              'radial-gradient(circle at 80% 20%, rgba(33, 31, 46, 1) 0%, rgba(33, 33, 35, 1) 100%)',
          }}
        >
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-4"
            >
              <div className="w-16 h-16 mx-auto bg-green-500/10 rounded-full flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-green-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-semibold text-white-primary">
                You are on the list!
              </h3>
              <p className="text-base text-white-80">
                We will notify you when we launch. Get ready for the arena!
              </p>
            </motion.div>
          ) : (
            <div className="space-y-10 text-center">
              {/* Header */}
              <div className="space-y-4">
                <h2 className="text-3xl font-semibold text-white-primary tracking-tight">
                  Early Access is Opening Soon
                </h2>
                <p className="text-base text-white-80">
                  Every match is fair, every transaction is transparent.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Email Input */}
                  <div className="relative flex-1">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <Mail size={20} className="text-white-60" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      required
                      className="w-full pl-11 pr-3 py-2.5 text-sm bg-input border border-border rounded-lg text-white-primary placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-gold-accent transition-all"
                    />
                  </div>

                  {/* Submit Button */}
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={mutation.isPending}
                    className="px-4 py-2 bg-black-primary hover:bg-white/5 border border-border text-white-primary text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {mutation.isPending ? 'Joining...' : 'Join Waitlist'}
                  </motion.button>
                </div>

                {/* Error Message */}
                {mutation.isError && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 text-destructive text-sm"
                  >
                    {mutation.error instanceof Error
                      ? mutation.error.message
                      : 'Failed to join waitlist'}
                  </motion.p>
                )}
              </form>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
