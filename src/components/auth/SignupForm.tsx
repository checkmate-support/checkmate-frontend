'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/lib/api/auth';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';
import { ChessKing } from '@/components/icons';

interface SignupFormProps {
  onSuccess?: () => void;
  onSwitchToLogin?: () => void;
}

export function SignupForm({ onSuccess, onSwitchToLogin }: SignupFormProps = {}) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);

  const USERNAME_REGEX = /^[a-zA-Z0-9_-]+$/;

  const mutation = useMutation({
    mutationFn: () => authApi.register({
      email,
      username,
      password,
      inviteCode: inviteCode.trim() || undefined,
    }),
    onSuccess: (data) => {
      localStorage.setItem('token', data.accessToken);
      router.push('/dashboard');
      onSuccess?.();
    },
  });

  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUsername(value);

    if (value.length > 0 && value.length < 3) {
      setUsernameError('Username must be at least 3 characters');
    } else if (value.length > 20) {
      setUsernameError('Username must be at most 20 characters');
    } else if (value.length > 0 && !USERNAME_REGEX.test(value)) {
      setUsernameError('Username can only contain letters, numbers, underscores and hyphens');
    } else {
      setUsernameError(null);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (username.length < 3 || !USERNAME_REGEX.test(username)) {
      setUsernameError('Username can only contain letters, numbers, underscores and hyphens');
      return;
    }

    if (email && username && password) {
      mutation.mutate();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-md mx-auto">
      <div className="flex flex-col gap-4">
        {/* Username Field */}
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-400 mb-1.5">
            Username
          </label>
          <motion.input
            whileFocus={{ scale: 1.01 }}
            id="username"
            type="text"
            value={username}
            onChange={handleUsernameChange}
            placeholder="e.g;ChessMaster"
            required
            minLength={3}
            maxLength={20}
            pattern="[a-zA-Z0-9_-]+"
            title="Username can only contain letters, numbers, underscores and hyphens"
            className={`w-full px-6 py-4 text-base bg-zinc-900 border rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 transition-all ${usernameError ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : 'border-zinc-800 focus:border-gold-accent focus:ring-gold-accent/20'}`}
          />
          {usernameError && (
            <p className="text-red-400 text-xs mt-1">{usernameError}</p>
          )}
        </div>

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

        {/* Password Field */}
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
              placeholder="Min. 8 characters"
              required
              minLength={8}
              pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$"
              title="Password must contain at least one uppercase letter, one lowercase letter, and one number"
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
        </div>

        {/* Invite Code Field (Optional) */}
        <div>
          <label htmlFor="inviteCode" className="block text-sm font-medium text-gray-400 mb-1.5">
            Invite Code <span className="text-gray-500">(Optional)</span>
          </label>
          <motion.input
            whileFocus={{ scale: 1.01 }}
            id="inviteCode"
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            placeholder="ABCD1"
            maxLength={5}
            pattern="[A-Z0-9]{5}"
            title="Invite code must be exactly 5 alphanumeric characters"
            className="w-full px-6 py-4 text-base bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20 transition-all uppercase"
          />
          <p className="text-xs text-gray-500 mt-1.5">
            Have an invite code? Get <span className="text-gold-accent font-semibold">5 free games</span> with no platform fees!
          </p>
        </div>

        {/* Confirm Password Field */}
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-400 mb-1.5">
            Confirm Password
          </label>
          <div className="relative">
            <motion.input
              whileFocus={{ scale: 1.01 }}
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              required
              className="w-full px-6 py-4 pr-12 text-base bg-zinc-900 border border-zinc-800 rounded-lg text-white placeholder:text-gray-500 focus:outline-none focus:border-gold-accent focus:ring-2 focus:ring-gold-accent/20 transition-all"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-300 transition-colors"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          type="submit"
          disabled={mutation.isPending}
          className="relative w-full px-6 py-4 bg-gradient-to-r from-gold-accent to-gold-secondary text-black-primary text-base rounded-lg font-semibold overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 uppercase"
        >
          <span>
            {mutation.isPending ? 'Creating account...' : 'Create Account'}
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
          {(() => {
            const error = mutation.error as any;
            const rawMessage = error?.response?.data?.message;
            const errorMessage: string = Array.isArray(rawMessage)
              ? rawMessage[0]
              : (typeof rawMessage === 'string' ? rawMessage : (error?.message || ''));

            const errorLower = errorMessage.toLowerCase();

            // Invite code error
            if (errorLower.includes('invite code')) {
              return 'Invalid invite code. Please check and try again.';
            }

            // Email/username already taken
            if (error?.response?.status === 409 || errorLower.includes('already')) {
              return 'This email or username is already taken. Please try another.';
            }

            // Username validation error
            if (errorLower.includes('username')) {
              return errorMessage;
            }

            // Email validation error
            if (errorLower.includes('email')) {
              return errorMessage;
            }

            // Password validation error
            if (errorLower.includes('password')) {
              return errorMessage;
            }

            // Generic error
            return errorMessage || 'Registration failed. Please try again.';
          })()}
        </motion.p>
      )}

      {/* Footer Link */}
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-400">
          Already have an account?{' '}
          {onSwitchToLogin ? (
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-gold-accent hover:text-gold-accent/80 font-medium underline"
            >
              Sign in
            </button>
          ) : (
            <Link href="/?login=true" className="text-gold-accent hover:text-gold-accent/80 font-medium underline">
              Sign in
            </Link>
          )}
        </p>
      </div>

      {/* Simplified Password Requirements */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>Password must contain at least 8 characters</p>
      </div>
    </form>
  );
}
