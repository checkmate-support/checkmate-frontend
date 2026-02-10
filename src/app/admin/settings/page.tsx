'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '@/lib/api/settings';
import { motion } from 'framer-motion';
import { Settings, Save, RefreshCw, DollarSign, Link as LinkIcon } from 'lucide-react';

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();

  // Fetch current platform settings
  const { data: settings, isLoading } = useQuery({
    queryKey: ['platformSettings'],
    queryFn: () => settingsApi.getPlatformSettings(),
  });

  // Fetch current blockchain platform fee
  const { data: blockchainFeeData } = useQuery({
    queryKey: ['blockchainPlatformFee'],
    queryFn: () => settingsApi.getBlockchainPlatformFee(),
    staleTime: 30 * 1000, // Cache for 30 seconds (blockchain data)
  });

  // Local state for entry fee presets form
  const [entryFeeOption1, setEntryFeeOption1] = useState<number>(3);
  const [entryFeeOption2, setEntryFeeOption2] = useState<number>(10);
  const [entryFeeOption3, setEntryFeeOption3] = useState<number>(15);

  // Sync entry fee presets with fetched settings
  useEffect(() => {
    if (settings?.entryFeeOptions) {
      const options = Array.isArray(settings.entryFeeOptions)
        ? settings.entryFeeOptions
        : JSON.parse(settings.entryFeeOptions as any);

      setEntryFeeOption1(options[0] || 3);
      setEntryFeeOption2(options[1] || 10);
      setEntryFeeOption3(options[2] || 15);
    }
  }, [settings]);

  // Local state for blockchain fee (in percentage, not basis points)
  const [blockchainFeePercent, setBlockchainFeePercent] = useState<number>(5); // Default 5%

  // Sync blockchain fee with fetched data from smart contract
  useEffect(() => {
    if (blockchainFeeData?.feeInPercent !== undefined) {
      setBlockchainFeePercent(blockchainFeeData.feeInPercent);
    }
  }, [blockchainFeeData]);

  // Mutation for updating entry fee presets
  const updateMutation = useMutation({
    mutationFn: (entryFeeOptions: number[]) =>
      settingsApi.updateEntryFeePresets({ entryFeeOptions }),
    onSuccess: () => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['platformSettings'] });
      queryClient.invalidateQueries({ queryKey: ['entryFeePresets'] });
    },
  });

  // Mutation for updating blockchain platform fee
  const blockchainFeeMutation = useMutation({
    mutationFn: (newFeeInBasisPoints: number) =>
      settingsApi.updateBlockchainPlatformFee(newFeeInBasisPoints),
    onSuccess: () => {
      // Refetch blockchain fee to show updated value
      queryClient.invalidateQueries({ queryKey: ['blockchainPlatformFee'] });
      queryClient.invalidateQueries({ queryKey: ['platformSettings'] });
    },
  });

  const handleSave = () => {
    const options = [entryFeeOption1, entryFeeOption2, entryFeeOption3]
      .filter((val) => val > 0) // Remove zeros
      .sort((a, b) => a - b); // Sort ascending

    if (options.length === 0) {
      alert('Please provide at least one valid entry fee option');
      return;
    }

    updateMutation.mutate(options);
  };

  const handleUpdateBlockchainFee = () => {
    if (blockchainFeePercent < 0 || blockchainFeePercent > 20) {
      alert('Fee must be between 0% and 20%');
      return;
    }

    // Convert percentage to basis points (5% -> 500 bps)
    const basisPoints = blockchainFeePercent * 100;
    blockchainFeeMutation.mutate(basisPoints);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 text-gold-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Settings className="w-8 h-8 text-gold-accent" />
          <h1 className="text-3xl font-bold text-white">Platform Settings</h1>
        </div>
        <p className="text-gray-400">Configure platform-wide settings and preferences</p>
      </div>

      {/* Entry Fee Presets Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <DollarSign className="w-6 h-6 text-gold-accent" />
          <h2 className="text-xl font-bold text-white">Entry Fee Presets</h2>
        </div>

        <p className="text-gray-400 text-sm mb-6">
          Configure the entry fee options that will be displayed to users when creating paid games.
          These preset buttons will appear in the game creation modal.
        </p>

        {/* Form Grid */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Option 1 (USDC)
            </label>
            <input
              type="number"
              min="0"
              max="10000"
              step="1"
              value={entryFeeOption1}
              onChange={(e) => setEntryFeeOption1(Number(e.target.value))}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Option 2 (USDC)
            </label>
            <input
              type="number"
              min="0"
              max="10000"
              step="1"
              value={entryFeeOption2}
              onChange={(e) => setEntryFeeOption2(Number(e.target.value))}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">
              Option 3 (USDC)
            </label>
            <input
              type="number"
              min="0"
              max="10000"
              step="1"
              value={entryFeeOption3}
              onChange={(e) => setEntryFeeOption3(Number(e.target.value))}
              className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent"
            />
          </div>
        </div>

        {/* Preview */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-400 mb-3">Preview:</p>
          <div className="grid grid-cols-3 gap-3 max-w-md">
            {[entryFeeOption1, entryFeeOption2, entryFeeOption3]
              .filter((val) => val > 0)
              .sort((a, b) => a - b)
              .map((preset, index) => (
                <div
                  key={index}
                  className="p-4 bg-gold-accent/10 border-2 border-gold-accent rounded-lg text-center"
                >
                  <p className="text-2xl font-bold text-gold-accent">{preset}</p>
                  <p className="text-xs text-gray-400 mt-1">USDC</p>
                </div>
              ))}
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          disabled={updateMutation.isPending}
          className="flex items-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {updateMutation.isPending ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Save Changes
            </>
          )}
        </button>

        {/* Success/Error Messages */}
        {updateMutation.isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
          >
            ✓ Entry fee presets updated successfully!
          </motion.div>
        )}

        {updateMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            ✗ Failed to update settings. Please try again.
          </motion.div>
        )}
      </motion.div>

      {/* Blockchain Platform Fee Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 mb-6"
      >
        <div className="flex items-center gap-3 mb-6">
          <LinkIcon className="w-6 h-6 text-gold-accent" />
          <h2 className="text-xl font-bold text-white">Blockchain Platform Fee</h2>
        </div>

        <p className="text-gray-400 text-sm mb-6">
          Update the platform fee percentage stored in the smart contract. This fee is applied when distributing prizes from paid games.
          Changes are executed on-chain and require no wallet connection.
        </p>

        {/* Fee Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Platform Fee Percentage
          </label>
          <div className="flex items-center gap-3 max-w-xs">
            <input
              type="number"
              min="0"
              max="20"
              step="0.5"
              value={blockchainFeePercent}
              onChange={(e) => setBlockchainFeePercent(Number(e.target.value))}
              className="flex-1 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white text-lg font-semibold focus:outline-none focus:border-gold-accent"
            />
            <span className="text-2xl font-bold text-gold-accent">%</span>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            Valid range: 0% - 20%
          </p>
        </div>

        {/* Update Button */}
        <button
          onClick={handleUpdateBlockchainFee}
          disabled={blockchainFeeMutation.isPending}
          className="flex items-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {blockchainFeeMutation.isPending ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Updating Blockchain...
            </>
          ) : (
            <>
              <Save className="w-5 h-5" />
              Update Blockchain Fee
            </>
          )}
        </button>

        {/* Success Message with Transaction Hash */}
        {blockchainFeeMutation.isSuccess && blockchainFeeMutation.data && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
          >
            <p className="font-semibold mb-2">Blockchain fee updated successfully!</p>
            <p className="text-xs text-gray-400 mb-1">
              Old Fee: {blockchainFeeMutation.data.oldFee} bps ({blockchainFeeMutation.data.oldFee / 100}%) →
              New Fee: {blockchainFeeMutation.data.newFee} bps ({blockchainFeeMutation.data.newFee / 100}%)
            </p>
            <p className="text-xs text-gray-400 mb-1">
              Gas Cost: {blockchainFeeMutation.data.gasCost} ETH
            </p>
            <a
              href={`https://sepolia.basescan.org/tx/${blockchainFeeMutation.data.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-gold-accent hover:underline flex items-center gap-1 mt-2"
            >
              View on Basescan
              <LinkIcon className="w-3 h-3" />
            </a>
          </motion.div>
        )}

        {/* Error Message */}
        {blockchainFeeMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            Failed to update blockchain fee. Please try again.
            {blockchainFeeMutation.error instanceof Error && (
              <p className="text-xs mt-1">{blockchainFeeMutation.error.message}</p>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
