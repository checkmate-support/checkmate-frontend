'use client';

import { useState, Suspense } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api/auth';
import { motion } from 'framer-motion';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { ChessKing } from '@/components/icons';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);

  const mutation = useMutation({
    mutationFn: () =>
      authApi.resetPassword({ resetToken: token!, newPassword: password }),
    onSuccess: () => {
      setSuccess(true);
      setTimeout(() => router.push('/?login=true'), 3000);
    },
  });

  if (!token) {
    return (
      <div className="text-center">
        <p className="text-red-400 mb-4">Invalid reset link</p>
        <Link
          href="/forgot-password"
          className="text-gold-accent hover:text-gold-accent/80 underline"
        >
          Request a new link
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center"
      >
        <div className="mb-4 text-gold-accent text-5xl">✓</div>
        <h3 className="text-xl font-semibold text-white mb-2">
          Password Reset Successful
        </h3>
        <p className="text-gray-400">Redirecting to login...</p>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        mutation.mutate();
      }}
    >
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-400 mb-1.5">
          New Password
        </label>
        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$"
            className="w-full px-6 py-4 pr-12 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-400 mb-1.5">
          Confirm Password
        </label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          className="w-full px-6 py-4 bg-zinc-900 border border-zinc-800 rounded-lg text-white focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20"
        />
        {password && confirmPassword && password !== confirmPassword && (
          <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
        )}
      </div>

      <button
        type="submit"
        disabled={mutation.isPending || password !== confirmPassword}
        className="w-full px-6 py-4 bg-gradient-to-r from-gold-accent to-gold-secondary text-black-primary rounded-lg font-semibold disabled:opacity-50 uppercase"
      >
        {mutation.isPending ? 'Resetting...' : 'Reset Password'}
      </button>

      {mutation.isError && (
        <p className="mt-3 text-red-400 text-sm text-center">
          {(mutation.error as any)?.response?.data?.message ||
            'Failed to reset password'}
        </p>
      )}

      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>
          Password must contain at least 8 characters with uppercase, lowercase,
          and a number
        </p>
      </div>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <section className="min-h-screen flex items-center justify-center px-4 py-12 bg-black">
      <div className="w-full max-w-md">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-8 flex justify-center"
        >
          <ChessKing className="w-12 h-12 text-gold-accent" size={48} />
        </motion.div>
        <h1 className="text-4xl font-bold text-white text-center mb-8">
          Set New <span className="text-gold-accent">Password</span>
        </h1>
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
          <Suspense fallback={<div>Loading...</div>}>
            <ResetPasswordForm />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
