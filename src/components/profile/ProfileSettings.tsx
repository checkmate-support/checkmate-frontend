'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usersApi } from '@/lib/api/users';
import { Loader2, AlertCircle, Check, Eye, EyeOff } from 'lucide-react';

interface ProfileSettingsProps {
  open: boolean;
  onClose: () => void;
  currentUsername: string;
  currentAvatar?: string | null;
  currentEmail: string;
}

export function ProfileSettings({
  open,
  onClose,
  currentUsername,
  currentAvatar,
  currentEmail,
}: ProfileSettingsProps) {
  // Profile fields
  const [username, setUsername] = useState(currentUsername);
  const [email, setEmail] = useState(currentEmail);
  const [avatar, setAvatar] = useState(currentAvatar || '');
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  // Confirmation dialog
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState('');
  const [pendingUpdates, setPendingUpdates] = useState<Record<string, string>>({});

  const queryClient = useQueryClient();

  const { mutate: updateProfile, isPending: profilePending } = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: () => {
      setProfileSuccess(true);
      setProfileError(null);
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setTimeout(() => {
        setProfileSuccess(false);
      }, 2000);
    },
    onError: (err: any) => {
      setProfileError(err.response?.data?.message || 'Failed to update profile');
      setProfileSuccess(false);
    },
  });

  const { mutate: changePassword, isPending: passwordPending } = useMutation({
    mutationFn: usersApi.changePassword,
    onSuccess: () => {
      setPasswordSuccess(true);
      setPasswordError(null);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        setPasswordSuccess(false);
      }, 2000);
    },
    onError: (err: any) => {
      setPasswordError(err.response?.data?.message || 'Failed to change password');
      setPasswordSuccess(false);
    },
  });

  const handleProfileSave = () => {
    setProfileError(null);

    // Username validation
    if (!username.trim()) {
      setProfileError('Username is required');
      return;
    }
    if (username.length < 3) {
      setProfileError('Username must be at least 3 characters');
      return;
    }
    if (username.length > 20) {
      setProfileError('Username must be less than 20 characters');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setProfileError('Username can only contain letters, numbers and underscores');
      return;
    }

    // Email validation
    if (!email.trim()) {
      setProfileError('Email is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileError('Please enter a valid email address');
      return;
    }

    // Build updates
    const updates: { username?: string; email?: string; avatar?: string } = {};
    if (username !== currentUsername) updates.username = username;
    if (email !== currentEmail) updates.email = email;
    if (avatar !== (currentAvatar || '')) updates.avatar = avatar;

    if (Object.keys(updates).length === 0) {
      return;
    }

    // Show confirmation if username or email changed
    if (updates.username || updates.email) {
      let message = '';
      if (updates.email) {
        message = `Are you sure you want to change your email to ${updates.email}?`;
      } else {
        message = `Are you sure you want to update your profile? Your email: ${currentEmail}`;
      }
      setConfirmationMessage(message);
      setPendingUpdates(updates);
      setShowConfirmation(true);
      return;
    }

    updateProfile(updates);
  };

  const handleConfirm = () => {
    setShowConfirmation(false);
    updateProfile(pendingUpdates);
  };

  const handlePasswordChange = () => {
    setPasswordError(null);

    if (!currentPassword) {
      setPasswordError('Current password is required');
      return;
    }
    if (currentPassword.length < 6) {
      setPasswordError('Current password must be at least 6 characters');
      return;
    }
    if (!newPassword) {
      setPasswordError('New password is required');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordError('New password must be different from current password');
      return;
    }

    changePassword({ currentPassword, newPassword });
  };

  const handleClose = () => {
    setUsername(currentUsername);
    setEmail(currentEmail);
    setAvatar(currentAvatar || '');
    setProfileError(null);
    setProfileSuccess(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setPasswordError(null);
    setPasswordSuccess(false);
    setShowConfirmation(false);
    onClose();
  };

  const isAnyPending = profilePending || passwordPending;

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="bg-zinc-900 border-white-20 text-white-primary max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">Profile Settings</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {/* === Account Info Section === */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gold-accent uppercase tracking-wider">Account Info</h3>

              {/* Username */}
              <div className="space-y-1.5">
                <label className="text-sm text-white-60">Username</label>
                <Input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  maxLength={20}
                  disabled={isAnyPending}
                  className="bg-zinc-800 border-white-20 text-white-primary"
                />
                <p className="text-xs text-white-60">
                  3-20 characters, letters, numbers and underscores only
                </p>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-sm text-white-60">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email"
                  disabled={isAnyPending}
                  className="bg-zinc-800 border-white-20 text-white-primary"
                />
              </div>

              {/* Avatar URL */}
              <div className="space-y-1.5">
                <label className="text-sm text-white-60">Avatar URL (optional)</label>
                <Input
                  type="url"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  disabled={isAnyPending}
                  className="bg-zinc-800 border-white-20 text-white-primary"
                />
              </div>

              {/* Profile Error/Success */}
              {profileError && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <p className="text-sm text-red-500">{profileError}</p>
                </div>
              )}
              {profileSuccess && (
                <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />
                  <p className="text-sm text-green-500">Profile updated successfully!</p>
                </div>
              )}

              <Button
                onClick={handleProfileSave}
                disabled={isAnyPending || profileSuccess}
                className="w-full bg-gold-accent text-black-primary hover:bg-gold-accent/90 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-lg font-semibold transition-all"
              >
                {profilePending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : profileSuccess ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Saved!
                  </>
                ) : (
                  'Save Changes'
                )}
              </Button>
            </div>

            {/* Divider */}
            <div className="border-t border-white-10" />

            {/* === Password Section === */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-gold-accent uppercase tracking-wider">Change Password</h3>

              {/* Current Password */}
              <div className="space-y-1.5">
                <label className="text-sm text-white-60">Current Password</label>
                <div className="relative">
                  <Input
                    type={showCurrentPassword ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    disabled={isAnyPending}
                    className="bg-zinc-800 border-white-20 text-white-primary pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white-60 hover:text-white-primary transition-colors"
                  >
                    {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="text-sm text-white-60">New Password</label>
                <div className="relative">
                  <Input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    disabled={isAnyPending}
                    className="bg-zinc-800 border-white-20 text-white-primary pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white-60 hover:text-white-primary transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div className="space-y-1.5">
                <label className="text-sm text-white-60">Confirm New Password</label>
                <div className="relative">
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    disabled={isAnyPending}
                    className="bg-zinc-800 border-white-20 text-white-primary pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white-60 hover:text-white-primary transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-xs text-white-60">Minimum 6 characters</p>
              </div>

              {/* Password Error/Success */}
              {passwordError && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                  <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <p className="text-sm text-red-500">{passwordError}</p>
                </div>
              )}
              {passwordSuccess && (
                <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                  <Check className="w-4 h-4 text-green-500 shrink-0" />
                  <p className="text-sm text-green-500">Password changed successfully!</p>
                </div>
              )}

              <Button
                onClick={handlePasswordChange}
                disabled={isAnyPending || passwordSuccess}
                className="w-full bg-zinc-800 text-white-primary hover:bg-zinc-700 border border-white-20 disabled:opacity-50 disabled:cursor-not-allowed py-3 rounded-lg font-semibold transition-all"
              >
                {passwordPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Changing...
                  </>
                ) : passwordSuccess ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Changed!
                  </>
                ) : (
                  'Change Password'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog open={showConfirmation} onOpenChange={() => setShowConfirmation(false)}>
        <DialogContent className="bg-zinc-900 border-white-20 text-white-primary">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">Confirm Changes</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-white-60">{confirmationMessage}</p>
          <div className="flex gap-3 mt-4">
            <Button
              onClick={handleConfirm}
              disabled={profilePending}
              className="flex-1 bg-gold-accent text-black-primary hover:bg-gold-accent/90 py-3 rounded-lg font-semibold transition-all"
            >
              {profilePending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Confirm'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowConfirmation(false)}
              disabled={profilePending}
              className="flex-1 border border-white-20 text-white-primary hover:bg-white-10 py-3 rounded-lg font-semibold transition-all"
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
