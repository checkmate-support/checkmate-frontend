'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Ban,
  CheckCircle,
  Mail,
  Shield,
  Wallet,
  Trophy,
  Calendar,
  MoreVertical,
  X
} from 'lucide-react';
import { adminApi } from '@/lib/api/admin';

interface User {
  id: string;
  username: string;
  email: string;
  walletAddress?: string | null;
  eloRating: number;
  wins: number;
  losses: number;
  draws: number;
  banned: boolean;
  verified: boolean;
  role: 'USER' | 'ADMIN';
  freeGamesRemaining: number;
  inviteCodeUsed?: string | null;
  createdAt: string;
}

// Mobile Card Component
function UserCard({ user, onAction }: { user: User; onAction: (user: User) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-zinc-800 border border-white-20 rounded-xl p-4 space-y-3"
    >
      {/* User Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gold-accent/20 flex items-center justify-center flex-shrink-0">
            <span className="text-base font-bold text-gold-accent">
              {user.username.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-base font-semibold text-white-primary">{user.username}</p>
              {user.role === 'ADMIN' && <Shield className="w-4 h-4 text-gold-accent" />}
              {user.verified && <CheckCircle className="w-4 h-4 text-green-500" />}
            </div>
            <p className="text-sm text-white-60 break-all">{user.email}</p>
          </div>
        </div>
        <button
          onClick={() => onAction(user)}
          className="p-2 hover:bg-white-10 rounded-lg transition-all flex-shrink-0"
        >
          <MoreVertical className="w-5 h-5 text-white-60" />
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white-20">
        <div>
          <p className="text-xs text-white-60 mb-1">Record</p>
          <p className="text-sm text-white-primary font-semibold">
            {user.wins}W / {user.losses}L / {user.draws}D
          </p>
        </div>
        <div>
          <p className="text-xs text-white-60 mb-1">Status</p>
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
              user.banned ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'
            }`}
          >
            {user.banned ? <Ban className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
            {user.banned ? 'Banned' : 'Active'}
          </span>
        </div>
      </div>

      {/* Wallet & Date Row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-white-60 mb-1">Wallet</p>
          {user.walletAddress ? (
            <div className="flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-white-60" />
              <span className="text-xs text-white-primary font-mono">
                {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
              </span>
            </div>
          ) : (
            <span className="text-xs text-white-60">Not connected</span>
          )}
        </div>
        <div>
          <p className="text-xs text-white-60 mb-1">Joined</p>
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-white-60" />
            <span className="text-xs text-white-60">
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      {(user.inviteCodeUsed || user.freeGamesRemaining > 0) && (
        <div className="pt-3 border-t border-white-20 space-y-1">
          {user.inviteCodeUsed && (
            <p className="text-xs text-gold-accent">Invite Code: {user.inviteCodeUsed}</p>
          )}
          {user.freeGamesRemaining > 0 && (
            <p className="text-xs text-gold-accent">
              {user.freeGamesRemaining} free games remaining
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'ALL' | 'USER' | 'ADMIN'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'BANNED'>('ALL');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showActionModal, setShowActionModal] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await adminApi.getUsers({
          search: searchQuery || undefined,
          role: filterRole !== 'ALL' ? filterRole : undefined,
          status: filterStatus !== 'ALL' ? filterStatus : undefined,
          page: 1,
          limit: 50,
        });

        if (!isMounted) return;

        setUsers(response.users);
      } catch (error) {
        console.error('Failed to fetch users:', error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUsers();

    return () => {
      isMounted = false;
    };
  }, [searchQuery, filterRole, filterStatus]);

  const handleBanUser = async (userId: string) => {
    try {
      await adminApi.banUser(userId);
      setUsers(users.map(u => u.id === userId ? { ...u, banned: true } : u));
      setShowActionModal(false);
      setSelectedUser(null);
    } catch (error: any) {
      console.error('Failed to ban user:', error);
      alert(error.response?.data?.message || 'Failed to ban user');
    }
  };

  const handleUnbanUser = async (userId: string) => {
    try {
      await adminApi.unbanUser(userId);
      setUsers(users.map(u => u.id === userId ? { ...u, banned: false } : u));
      setShowActionModal(false);
      setSelectedUser(null);
    } catch (error: any) {
      console.error('Failed to unban user:', error);
      alert(error.response?.data?.message || 'Failed to unban user');
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.walletAddress?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesRole = filterRole === 'ALL' || user.role === filterRole;
    const matchesStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'ACTIVE' && !user.banned) ||
      (filterStatus === 'BANNED' && user.banned);

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white-primary mb-2">User Management</h1>
          <p className="text-sm text-white-60">
            Total: {users.length} users • Active: {users.filter(u => !u.banned).length} • Banned: {users.filter(u => u.banned).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white-60" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary placeholder:text-white-60 focus:outline-none focus:border-gold-accent"
            />
          </div>

          {/* Role Filter */}
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as any)}
            className="px-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary focus:outline-none focus:border-gold-accent"
          >
            <option value="ALL">All Roles</option>
            <option value="USER">Users</option>
            <option value="ADMIN">Admins</option>
          </select>

          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="px-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary focus:outline-none focus:border-gold-accent"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="BANNED">Banned</option>
          </select>
        </div>
      </div>

      {/* Users Table - Desktop */}
      <div className="hidden md:block bg-zinc-900 border border-white-20 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-800 border-b border-white-20">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">User</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Stats</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Wallet</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Joined</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-white-primary">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white-20">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-white-60">
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-white-60">
                    No users found
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <motion.tr
                    key={user.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white-5 transition-colors"
                  >
                    {/* User Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gold-accent/20 flex items-center justify-center">
                          <span className="text-sm font-bold text-gold-accent">
                            {user.username.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-white-primary">{user.username}</p>
                            {user.role === 'ADMIN' && (
                              <Shield className="w-4 h-4 text-gold-accent" />
                            )}
                            {user.verified && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                          </div>
                          <p className="text-xs text-white-60">{user.email}</p>
                          {user.inviteCodeUsed && (
                            <p className="text-xs text-gold-accent">Code: {user.inviteCodeUsed}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Stats */}
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-sm text-white-primary">
                          {user.wins}W / {user.losses}L / {user.draws}D
                        </p>
                        {user.freeGamesRemaining > 0 && (
                          <p className="text-xs text-gold-accent">
                            {user.freeGamesRemaining} free games left
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Wallet */}
                    <td className="px-6 py-4">
                      {user.walletAddress ? (
                        <div className="flex items-center gap-2">
                          <Wallet className="w-4 h-4 text-white-60" />
                          <span className="text-sm text-white-primary font-mono">
                            {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-white-60">Not connected</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          user.banned
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-green-500/10 text-green-500'
                        }`}
                      >
                        {user.banned ? (
                          <>
                            <Ban className="w-3 h-3" />
                            Banned
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </>
                        )}
                      </span>
                    </td>

                    {/* Joined Date */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-white-60" />
                        <span className="text-sm text-white-60">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setSelectedUser(user);
                            setShowActionModal(true);
                          }}
                          className="p-2 hover:bg-white-10 rounded-lg transition-all"
                        >
                          <MoreVertical className="w-5 h-5 text-white-60" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-12 text-center text-white-60">
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-12 text-center text-white-60">
            No users found
          </div>
        ) : (
          filteredUsers.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onAction={(user) => {
                setSelectedUser(user);
                setShowActionModal(true);
              }}
            />
          ))
        )}
      </div>

      {/* Action Modal */}
      {showActionModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white-20 rounded-xl p-6 max-w-md w-full"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white-primary">
                Manage User: {selectedUser.username}
              </h3>
              <button
                onClick={() => {
                  setShowActionModal(false);
                  setSelectedUser(null);
                }}
                className="p-2 hover:bg-white-10 rounded-lg transition-all"
              >
                <X className="w-5 h-5 text-white-60" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-white-5 rounded-lg">
                <p className="text-sm text-white-60 mb-2">Email: {selectedUser.email}</p>
                <p className="text-sm text-white-60 mb-2">Record: {selectedUser.wins}W / {selectedUser.losses}L / {selectedUser.draws}D</p>
                <p className="text-sm text-white-60">
                  Status: {selectedUser.banned ? 'Banned' : 'Active'}
                </p>
              </div>

              {selectedUser.banned ? (
                <button
                  onClick={() => handleUnbanUser(selectedUser.id)}
                  className="w-full px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  Unban User
                </button>
              ) : (
                <button
                  onClick={() => handleBanUser(selectedUser.id)}
                  className="w-full px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                >
                  <Ban className="w-5 h-5" />
                  Ban User
                </button>
              )}

              <p className="text-xs text-white-60 text-center">
                {selectedUser.banned
                  ? 'Unbanning will allow this user to access the platform again'
                  : 'Banning will prevent this user from playing games'}
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
