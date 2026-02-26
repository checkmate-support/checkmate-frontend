'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  Copy,
  CheckCircle,
  XCircle,
  Calendar,
  Users,
  Sparkles,
  X,
  RefreshCw,
  DollarSign,
  UserCircle
} from 'lucide-react';
import { inviteCodeApi, InviteCode, InviteCodeStats } from '@/lib/api/invite-code';

export default function AdminInviteCodesPage() {
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [stats, setStats] = useState<InviteCodeStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [customCode, setCustomCode] = useState('');
  const [usesRemaining, setUsesRemaining] = useState<number | undefined>();
  const [creating, setCreating] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    fetchCodes();
    fetchStats();
  }, []);

  const fetchCodes = async () => {
    try {
      setLoading(true);
      const data = await inviteCodeApi.getAllInviteCodes();
      setCodes(data);
    } catch (error) {
      console.error('Failed to fetch codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await inviteCodeApi.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleAutoGenerate = async () => {
    try {
      setCreating(true);
      await inviteCodeApi.createInviteCode({});
      await fetchCodes();
      await fetchStats();
      setShowCreateModal(false);
    } catch (error: any) {
      alert(`Failed to generate code: ${error.response?.data?.message || error.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleCreateCustom = async () => {
    if (!customCode.trim() || customCode.length !== 5) {
      alert('Code must be exactly 5 alphanumeric characters');
      return;
    }

    try {
      setCreating(true);
      await inviteCodeApi.createInviteCode({
        customCode: customCode.toUpperCase(),
        usesRemaining,
      });
      await fetchCodes();
      await fetchStats();
      setShowCreateModal(false);
      setCustomCode('');
      setUsesRemaining(undefined);
    } catch (error: any) {
      alert(`Failed to create code: ${error.response?.data?.message || error.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleToggleActive = async (code: string, isActive: boolean) => {
    try {
      if (isActive) {
        await inviteCodeApi.deactivateInviteCode(code);
      } else {
        await inviteCodeApi.reactivateInviteCode(code);
      }
      await fetchCodes();
    } catch (error: any) {
      alert(`Failed to update code: ${error.response?.data?.message || error.message}`);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-bold text-white-primary mb-2">Invite Code Management</h1>
          <p className="text-sm text-white-60">
            Generate and manage invite codes for new users
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="w-full sm:w-auto px-4 py-2 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Code
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
            <p className="text-sm text-white-60 mb-2">Total Codes</p>
            <p className="text-3xl font-bold text-white-primary">{stats.totalCodes}</p>
          </div>
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
            <p className="text-sm text-white-60 mb-2">Active Codes</p>
            <p className="text-3xl font-bold text-green-500">{stats.activeCodes}</p>
          </div>
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
            <p className="text-sm text-white-60 mb-2">Total Uses</p>
            <p className="text-3xl font-bold text-gold-accent">{stats.totalUses}</p>
          </div>
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6">
            <p className="text-sm text-white-60 mb-2">Free Games Granted</p>
            <p className="text-3xl font-bold text-blue-500">{stats.totalFreeGamesGranted}</p>
          </div>
        </div>
      )}

      {/* Codes Table - Desktop */}
      <div className="hidden md:block bg-zinc-900 border border-white-20 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-zinc-800 border-b border-white-20">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Code</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Created By</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Usage</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Total Deposits</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Total Commission</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-white-primary">Created</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-white-primary">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white-20">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-white-60">
                    Loading invite codes...
                  </td>
                </tr>
              ) : codes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <Sparkles className="w-12 h-12 text-white-60 mx-auto mb-3" />
                    <p className="text-white-60 mb-2">No invite codes yet</p>
                    <button
                      onClick={() => setShowCreateModal(true)}
                      className="text-gold-accent hover:underline text-sm"
                    >
                      Create your first code
                    </button>
                  </td>
                </tr>
              ) : (
                codes.map((code) => (
                  <motion.tr
                    key={code.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-white-5 transition-colors"
                  >
                    {/* Code */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <code className="px-3 py-1.5 bg-zinc-800 border border-white-20 rounded-lg text-gold-accent font-mono text-sm font-semibold">
                          {code.code}
                        </code>
                        <button
                          onClick={() => handleCopyCode(code.code)}
                          className="p-1.5 hover:bg-white-10 rounded-lg transition-all"
                          title="Copy code"
                        >
                          {copiedCode === code.code ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4 text-white-60" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Created By */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <UserCircle className="w-4 h-4 text-white-60" />
                        <span className="text-sm text-white-primary">
                          {code.createdByAdmin?.username || 'Unknown'}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                          code.isActive
                            ? 'bg-green-500/10 text-green-500'
                            : 'bg-red-500/10 text-red-500'
                        }`}
                      >
                        {code.isActive ? (
                          <>
                            <CheckCircle className="w-3 h-3" />
                            Active
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            Inactive
                          </>
                        )}
                      </span>
                    </td>

                    {/* Usage */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-white-60" />
                        <span className="text-sm text-white-primary">
                          {code.usedCount}
                          {code.usesRemaining !== null && ` / ${code.usedCount + code.usesRemaining}`}
                        </span>
                      </div>
                      {code.usesRemaining === null && (
                        <p className="text-xs text-white-60 mt-1">Unlimited uses</p>
                      )}
                    </td>

                    {/* Total Deposits */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-semibold text-white-primary">
                          {code.totalDeposits ? `$${parseFloat(code.totalDeposits).toFixed(2)}` : '$0.00'}
                        </span>
                      </div>
                      <p className="text-xs text-white-60 mt-1">USDC deposits</p>
                    </td>

                    {/* Total Commission */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <DollarSign className="w-4 h-4 text-gold-accent" />
                        <span className="text-sm font-semibold text-white-primary">
                          {code.totalCommission ? `$${parseFloat(code.totalCommission).toFixed(2)}` : '$0.00'}
                        </span>
                      </div>
                      <p className="text-xs text-white-60 mt-1">Platform fees</p>
                    </td>

                    {/* Created Date */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-white-60" />
                        <span className="text-sm text-white-60">
                          {new Date(code.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleActive(code.code, code.isActive)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                            code.isActive
                              ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                              : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                          }`}
                        >
                          {code.isActive ? 'Deactivate' : 'Activate'}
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

      {/* Codes Cards - Mobile */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-6 text-center text-white-60">
            Loading invite codes...
          </div>
        ) : codes.length === 0 ? (
          <div className="bg-zinc-900 border border-white-20 rounded-xl p-8 text-center">
            <Sparkles className="w-12 h-12 text-white-60 mx-auto mb-3" />
            <p className="text-white-60 mb-2">No invite codes yet</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-gold-accent hover:underline text-sm"
            >
              Create your first code
            </button>
          </div>
        ) : (
          codes.map((code) => (
            <motion.div
              key={code.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-zinc-900 border border-white-20 rounded-xl p-4 space-y-3"
            >
              {/* Code Header with Copy Button */}
              <div className="flex items-center justify-between">
                <code className="px-3 py-1.5 bg-zinc-800 border border-white-20 rounded-lg text-gold-accent font-mono text-sm font-semibold">
                  {code.code}
                </code>
                <button
                  onClick={() => handleCopyCode(code.code)}
                  className="p-2 hover:bg-white-10 rounded-lg transition-all"
                  title="Copy code"
                >
                  {copiedCode === code.code ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5 text-white-60" />
                  )}
                </button>
              </div>

              {/* Created By */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Created By</span>
                <div className="flex items-center gap-2">
                  <UserCircle className="w-4 h-4 text-white-60" />
                  <span className="text-sm text-white-primary font-medium">
                    {code.createdByAdmin?.username || 'Unknown'}
                  </span>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Status</span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    code.isActive
                      ? 'bg-green-500/10 text-green-500'
                      : 'bg-red-500/10 text-red-500'
                  }`}
                >
                  {code.isActive ? (
                    <>
                      <CheckCircle className="w-3 h-3" />
                      Active
                    </>
                  ) : (
                    <>
                      <XCircle className="w-3 h-3" />
                      Inactive
                    </>
                  )}
                </span>
              </div>

              {/* Usage */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Usage</span>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <Users className="w-4 h-4 text-white-60" />
                    <span className="text-sm text-white-primary font-medium">
                      {code.usedCount}
                      {code.usesRemaining !== null && ` / ${code.usedCount + code.usesRemaining}`}
                    </span>
                  </div>
                  {code.usesRemaining === null && (
                    <p className="text-xs text-white-60 mt-0.5">Unlimited</p>
                  )}
                </div>
              </div>

              {/* Total Deposits */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Total Deposits</span>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-semibold text-white-primary">
                      {code.totalDeposits ? `$${parseFloat(code.totalDeposits).toFixed(2)}` : '$0.00'}
                    </span>
                  </div>
                  <p className="text-xs text-white-60 mt-0.5">USDC deposits</p>
                </div>
              </div>

              {/* Total Commission */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Commission</span>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    <DollarSign className="w-4 h-4 text-gold-accent" />
                    <span className="text-sm font-semibold text-white-primary">
                      {code.totalCommission ? `$${parseFloat(code.totalCommission).toFixed(2)}` : '$0.00'}
                    </span>
                  </div>
                  <p className="text-xs text-white-60 mt-0.5">Platform fees</p>
                </div>
              </div>

              {/* Created Date */}
              <div className="flex items-center justify-between py-2 border-b border-white-10">
                <span className="text-sm text-white-60">Created</span>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-white-60" />
                  <span className="text-sm text-white-60">
                    {new Date(code.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2">
                <button
                  onClick={() => handleToggleActive(code.code, code.isActive)}
                  className={`w-full px-4 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    code.isActive
                      ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                      : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                  }`}
                >
                  {code.isActive ? 'Deactivate Code' : 'Activate Code'}
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-white-20 rounded-xl p-4 sm:p-6 max-w-md w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white-primary">Create Invite Code</h3>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setCustomCode('');
                  setUsesRemaining(undefined);
                }}
                className="p-2 hover:bg-white-10 rounded-lg transition-all"
              >
                <X className="w-5 h-5 text-white-60" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Auto Generate */}
              <div>
                <button
                  onClick={handleAutoGenerate}
                  disabled={creating}
                  className="w-full px-4 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black-primary font-semibold rounded-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-5 h-5 ${creating ? 'animate-spin' : ''}`} />
                  Auto-Generate Code
                </button>
                <p className="text-xs text-white-60 mt-2 text-center">
                  Generates a random 5-character code (e.g., ABCD1)
                </p>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white-20"></div>
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-zinc-900 text-white-60">OR</span>
                </div>
              </div>

              {/* Custom Code */}
              <div>
                <label className="block text-sm font-medium text-white-60 mb-2">
                  Custom Code
                </label>
                <input
                  type="text"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())}
                  placeholder="ABCD1"
                  maxLength={5}
                  className="w-full px-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary placeholder:text-white-60 focus:outline-none focus:border-gold-accent uppercase font-mono"
                />
                <p className="text-xs text-white-60 mt-1.5">
                  Exactly 5 alphanumeric characters (A-Z, 0-9)
                </p>
              </div>

              {/* Max Uses (Optional) */}
              <div>
                <label className="block text-sm font-medium text-white-60 mb-2">
                  Max Uses <span className="text-white-60/60">(Optional)</span>
                </label>
                <input
                  type="number"
                  value={usesRemaining || ''}
                  onChange={(e) => setUsesRemaining(e.target.value ? parseInt(e.target.value) : undefined)}
                  placeholder="Unlimited"
                  min="1"
                  className="w-full px-4 py-3 bg-zinc-800 border border-white-20 rounded-lg text-white-primary placeholder:text-white-60 focus:outline-none focus:border-gold-accent"
                />
                <p className="text-xs text-white-60 mt-1.5">
                  Leave empty for unlimited uses
                </p>
              </div>

              <button
                onClick={handleCreateCustom}
                disabled={creating || !customCode.trim() || customCode.length !== 5}
                className="w-full px-4 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creating ? 'Creating...' : 'Create Custom Code'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
