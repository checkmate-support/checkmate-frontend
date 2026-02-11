'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usersApi } from '@/lib/api/users';
import { Loader2, AlertCircle, Check } from 'lucide-react';

interface ProfileSettingsProps {
  open: boolean;
  onClose: () => void;
  currentUsername: string;
  currentAvatar?: string | null;
}

export function ProfileSettings({
  open,
  onClose,
  currentUsername,
  currentAvatar,
}: ProfileSettingsProps) {
  const [username, setUsername] = useState(currentUsername);
  const [avatar, setAvatar] = useState(currentAvatar || '');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const queryClient = useQueryClient();

  const { mutate: updateProfile, isPending } = useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: () => {
      setSuccess(true);
      setError(null);

      // Invalidate user queries to refetch updated data
      queryClient.invalidateQueries({ queryKey: ['user'] });
      queryClient.invalidateQueries({ queryKey: ['profile'] });

      // Close modal after 1.5 seconds
      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 1500);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to update profile');
      setSuccess(false);
    },
  });

  const handleSave = () => {
    setError(null);

    // Validation
    if (!username.trim()) {
      setError('Username is required');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }

    if (username.length > 20) {
      setError('Username must be less than 20 characters');
      return;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Username can only contain letters, numbers and underscores');
      return;
    }

    // Only send changed fields
    const updates: { username?: string; avatar?: string } = {};
    if (username !== currentUsername) {
      updates.username = username;
    }
    if (avatar !== currentAvatar) {
      updates.avatar = avatar;
    }

    // If nothing changed, just close
    if (Object.keys(updates).length === 0) {
      onClose();
      return;
    }

    updateProfile(updates);
  };

  const handleCancel = () => {
    setUsername(currentUsername);
    setAvatar(currentAvatar || '');
    setError(null);
    setSuccess(false);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-zinc-900 border-white-20 text-white-primary">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">Profile Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Username Input */}
          <div className="space-y-2">
            <label className="text-sm text-white-60">Username</label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              maxLength={20}
              disabled={isPending || success}
              className="bg-zinc-800 border-white-20 text-white-primary"
            />
            <p className="text-xs text-white-60">
              3-20 characters, letters, numbers and underscores only
            </p>
          </div>

          {/* Avatar URL Input (optional for future) */}
          <div className="space-y-2">
            <label className="text-sm text-white-60">Avatar URL (optional)</label>
            <Input
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              placeholder="https://example.com/avatar.jpg"
              disabled={isPending || success}
              className="bg-zinc-800 border-white-20 text-white-primary"
            />
            <p className="text-xs text-white-60">
              Enter a valid image URL for your avatar
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500" />
              <p className="text-sm text-red-500">{error}</p>
            </div>
          )}

          {/* Success Display */}
          {success && (
            <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
              <Check className="w-4 h-4 text-green-500" />
              <p className="text-sm text-green-500">Profile updated successfully!</p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleSave}
              disabled={isPending || success}
              className="flex-1 bg-gold-accent text-black-primary hover:bg-gold-accent/90 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-lg font-semibold transition-all"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : success ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  Saved!
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isPending || success}
              className="flex-1 border border-white-20 text-white-primary hover:bg-white-10 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-3 rounded-lg font-semibold transition-all"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
