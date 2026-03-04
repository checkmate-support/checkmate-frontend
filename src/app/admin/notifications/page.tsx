'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationsApi, WaitlistUser } from '@/lib/api/notifications';
import { motion } from 'framer-motion';
import { Bell, Mail, CheckCircle2, XCircle, RefreshCw, Users, Send } from 'lucide-react';

export default function AdminNotificationsPage() {
  const queryClient = useQueryClient();
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  // Fetch waitlist users
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['waitlistUsers'],
    queryFn: () => notificationsApi.getWaitlistUsers(),
  });

  const users = data?.users || [];
  const stats = data?.stats || { total: 0, notified: 0, unnotified: 0 };

  // Send emails mutation
  const sendEmailsMutation = useMutation({
    mutationFn: (dto: { userIds: string[]; sendToAll?: boolean }) =>
      notificationsApi.sendWaitlistEmails(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['waitlistUsers'] });
      setSelectedUserIds([]);
    },
  });

  // Handle checkbox toggle
  const handleToggleUser = (userId: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  // Handle select all unnotified
  const handleSelectAllUnnotified = () => {
    const unnotified = users.filter((user) => !user.notifiedAt);
    const allUnnotifiedIds = unnotified.map((user) => user.id);

    if (selectedUserIds.length === allUnnotifiedIds.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(allUnnotifiedIds);
    }
  };

  // Handle send to selected
  const handleSendToSelected = () => {
    if (selectedUserIds.length === 0) {
      alert('Please select at least one user');
      return;
    }

    if (
      confirm(
        `Send launch emails to ${selectedUserIds.length} selected user(s)?`,
      )
    ) {
      sendEmailsMutation.mutate({ userIds: selectedUserIds, sendToAll: false });
    }
  };

  // Handle send to all unnotified
  const handleSendToAllUnnotified = () => {
    const unnotifiedCount = stats.unnotified;

    if (unnotifiedCount === 0) {
      alert('No unnotified users to send emails to');
      return;
    }

    if (
      confirm(
        `Send launch emails to all ${unnotifiedCount} unnotified user(s)? This action cannot be undone.`,
      )
    ) {
      sendEmailsMutation.mutate({ userIds: [], sendToAll: true });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 text-gold-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center gap-2 md:gap-3 mb-2">
          <Bell className="w-6 h-6 md:w-8 md:h-8 text-gold-accent" />
          <h1 className="text-2xl md:text-3xl font-bold text-white">
            Waitlist Notifications
          </h1>
        </div>
        <p className="text-sm md:text-base text-gray-400">
          Send launch emails to waitlist users
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-5 h-5 text-blue-400" />
            <p className="text-sm text-gray-400">Total Users</p>
          </div>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-400" />
            <p className="text-sm text-gray-400">Notified</p>
          </div>
          <p className="text-3xl font-bold text-green-400">{stats.notified}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-5 h-5 text-orange-400" />
            <p className="text-sm text-gray-400">Unnotified</p>
          </div>
          <p className="text-3xl font-bold text-orange-400">
            {stats.unnotified}
          </p>
        </motion.div>
      </div>

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 md:p-6 mb-6"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleSelectAllUnnotified}
            disabled={stats.unnotified === 0}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 hover:bg-zinc-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-5 h-5" />
            {selectedUserIds.length === stats.unnotified && stats.unnotified > 0
              ? 'Deselect All Unnotified'
              : 'Select All Unnotified'}
          </button>

          <button
            onClick={handleSendToSelected}
            disabled={selectedUserIds.length === 0 || sendEmailsMutation.isPending}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendEmailsMutation.isPending ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Send to Selected ({selectedUserIds.length})
              </>
            )}
          </button>

          <button
            onClick={handleSendToAllUnnotified}
            disabled={stats.unnotified === 0 || sendEmailsMutation.isPending}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendEmailsMutation.isPending ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Mail className="w-5 h-5" />
                Send to All Unnotified ({stats.unnotified})
              </>
            )}
          </button>
        </div>

        {/* Success/Error Messages */}
        {sendEmailsMutation.isSuccess && sendEmailsMutation.data && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
          >
            <p className="font-semibold mb-2">{sendEmailsMutation.data.message}</p>
            <p className="text-xs text-gray-400">
              Sent: {sendEmailsMutation.data.sent} | Failed: {sendEmailsMutation.data.failed}
            </p>
            {sendEmailsMutation.data.details.some((d) => d.status === 'failed') && (
              <div className="mt-2 text-xs">
                <p className="text-red-400">Failed emails:</p>
                <ul className="list-disc list-inside mt-1">
                  {sendEmailsMutation.data.details
                    .filter((d) => d.status === 'failed')
                    .map((d, idx) => (
                      <li key={idx}>
                        {d.email}: {d.error || 'Unknown error'}
                      </li>
                    ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {sendEmailsMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            Failed to send emails. Please try again.
          </motion.div>
        )}
      </motion.div>

      {/* Waitlist Users Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
      >
        {/* Mobile: Card Layout */}
        <div className="block md:hidden">
          {users.map((user) => (
            <div
              key={user.id}
              className="p-4 border-b border-zinc-800 last:border-b-0"
            >
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={selectedUserIds.includes(user.id)}
                  onChange={() => handleToggleUser(user.id)}
                  disabled={!!user.notifiedAt}
                  className="mt-1 w-4 h-4 accent-gold-accent disabled:opacity-50"
                />
                <div className="flex-1">
                  <p className="font-semibold text-white mb-1">{user.email}</p>
                  <div className="flex items-center gap-2 mb-2">
                    {user.notifiedAt ? (
                      <span className="px-2 py-1 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-400">
                        Notified
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-orange-500/10 border border-orange-500/30 rounded text-xs text-orange-400">
                        Pending
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400">
                    Joined: {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                  {user.notifiedAt && (
                    <p className="text-xs text-gray-400">
                      Notified: {new Date(user.notifiedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: Table Layout */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-800">
              <tr className="text-gray-400 text-left">
                <th className="p-4 w-12">
                  <input
                    type="checkbox"
                    checked={
                      selectedUserIds.length === stats.unnotified &&
                      stats.unnotified > 0
                    }
                    onChange={handleSelectAllUnnotified}
                    className="w-4 h-4 accent-gold-accent"
                  />
                </th>
                <th className="p-4">Email</th>
                <th className="p-4">Referral Code</th>
                <th className="p-4">Join Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Notified At</th>
              </tr>
            </thead>
            <tbody className="text-white">
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-b border-zinc-800 hover:bg-zinc-800/50"
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(user.id)}
                      onChange={() => handleToggleUser(user.id)}
                      disabled={!!user.notifiedAt}
                      className="w-4 h-4 accent-gold-accent disabled:opacity-50"
                    />
                  </td>
                  <td className="p-4 font-medium">{user.email}</td>
                  <td className="p-4 text-gray-400">
                    {user.referralCode || '-'}
                  </td>
                  <td className="p-4 text-gray-400">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    {user.notifiedAt ? (
                      <span className="px-2 py-1 bg-green-500/10 border border-green-500/30 rounded text-xs text-green-400">
                        Notified
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-orange-500/10 border border-orange-500/30 rounded text-xs text-orange-400">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-gray-400">
                    {user.notifiedAt
                      ? new Date(user.notifiedAt).toLocaleDateString()
                      : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <div className="p-8 text-center text-gray-400">
            No waitlist users found
          </div>
        )}
      </motion.div>
    </div>
  );
}
