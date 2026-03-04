'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api/auth';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { ChessKing } from '@/components/icons';
import Link from 'next/link';

interface LoginFormProps {
  onSuccess?: () => void;
  onSwitchToSignup?: () => void;
}

export function LoginForm({ onSuccess, onSwitchToSignup }: LoginFormProps = {}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: () => authApi.login({ email, password }),
    onSuccess: (data) => {
      localStorage.setItem('token', data.accessToken);
      router.push('/dashboard');
      onSuccess?.();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      mutation.mutate();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col gap-4">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-400 mb-1.5">
            Email
          </label>
          <motion.input
            whileFocus={{ scale: 1.01 }}
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full px-6 py-4 text-base bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20 transition-all"
          />
        </div>

        {/* Password Field with Toggle */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-400 mb-1.5">
            Password
          </label>
          <div className="relative">
            <motion.input
              whileFocus={{ scale: 1.01 }}
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full px-6 py-4 pr-12 text-base bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <div className="text-right">
            <Link
              href="/forgot-password"
              className="text-sm text-gold-accent hover:text-gold-accent/80 font-medium"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {/* Submit Button with Gold Gradient and Chess Icon */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={mutation.isPending}
          className="relative w-full px-6 py-4 bg-gradient-to-r from-gold-accent to-gold-secondary text-black-primary text-base rounded-lg font-semibold overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 uppercase"
        >
          <span>
            {mutation.isPending ? 'Logging in...' : 'Login'}
          </span>
          <ChessKing className="w-5 h-5" size={20} />
        </motion.button>
      </div>

      {mutation.isError && (
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 text-red-400 text-sm text-center"
        >
          {(mutation.error as any)?.response?.data?.message || 'Invalid email or password'}
        </motion.p>
      )}

      {/* Footer Link */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-400">
          Don't have an account?{' '}
          {onSwitchToSignup ? (
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="text-gold-accent hover:text-gold-accent/80 font-medium underline"
            >
              Create account
            </button>
          ) : (
            <a href="/signup" className="text-gold-accent hover:text-gold-accent/80 font-medium underline">
              Create account
            </a>
          )}
        </p>
      </div>
    </form>
  );
}
