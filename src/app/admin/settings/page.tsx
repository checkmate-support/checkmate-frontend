'use client';

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '@/lib/api/settings';
import { adminApi } from '@/lib/api/admin';
import { motion } from 'framer-motion';
import { Settings, Save, RefreshCw, DollarSign, Link as LinkIcon, Wallet, Users, Download, Clock, ToggleLeft, ToggleRight, Network } from 'lucide-react';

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

  // Dynamic entry fee state
  const [entryFeeCount, setEntryFeeCount] = useState<number | ''>(0);
  const [entryFeeValues, setEntryFeeValues] = useState<number[]>([]);

  // Dynamic time control state
  const [timeControlCount, setTimeControlCount] = useState<number | ''>(0);
  const [timeControlValues, setTimeControlValues] = useState<number[]>([]);

  // Sync entry fee presets with fetched settings
  useEffect(() => {
    if (settings?.entryFeeOptions) {
      const options = Array.isArray(settings.entryFeeOptions)
        ? settings.entryFeeOptions
        : JSON.parse(settings.entryFeeOptions as any);
      const numOptions = options.map(Number);
      setEntryFeeCount(numOptions.length);
      setEntryFeeValues(numOptions);
    }
  }, [settings]);

  // Sync time control presets with fetched settings
  useEffect(() => {
    if (settings?.timeControlOptions) {
      const options = Array.isArray(settings.timeControlOptions)
        ? settings.timeControlOptions
        : JSON.parse(settings.timeControlOptions as any);
      const numOptions = options.map(Number);
      setTimeControlCount(numOptions.length);
      setTimeControlValues(numOptions);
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

  // Blockchain network state
  const [blockchainNetwork, setBlockchainNetwork] = useState<'base' | 'base-sepolia'>('base-sepolia');

  // Fetch current blockchain network
  const { data: networkData } = useQuery({
    queryKey: ['blockchainNetwork'],
    queryFn: () => settingsApi.getBlockchainNetwork(),
  });

  // Sync network state with fetched data
  useEffect(() => {
    if (networkData?.network) {
      setBlockchainNetwork(networkData.network);
    }
  }, [networkData]);

  // Mutation for updating blockchain network
  const networkMutation = useMutation({
    mutationFn: (network: 'base' | 'base-sepolia') =>
      settingsApi.updateBlockchainNetwork({ network }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['blockchainNetwork'] });
      queryClient.invalidateQueries({ queryKey: ['networkConfig'] });
      queryClient.invalidateQueries({ queryKey: ['platformSettings'] });
      // Invalidate wallet-related queries so balances re-fetch from new chain
      queryClient.invalidateQueries({ queryKey: ['wallet'] });
    },
  });

  // Waitlist enabled state
  const [waitlistEnabled, setWaitlistEnabled] = useState<boolean>(true);

  // Sync waitlist status with fetched settings
  useEffect(() => {
    if (settings?.waitlistEnabled !== undefined) {
      setWaitlistEnabled(settings.waitlistEnabled);
    }
  }, [settings]);

  // Mutation for updating waitlist status
  const waitlistMutation = useMutation({
    mutationFn: (enabled: boolean) =>
      settingsApi.updateWaitlistEnabled(enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platformSettings'] });
    },
  });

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

  // Blockchain contract stats
  const { data: blockchainStats, refetch: refetchBlockchainStats } = useQuery({
    queryKey: ['blockchainStats'],
    queryFn: () => adminApi.getBlockchainStats(),
    refetchInterval: 30_000, // Refetch every 30 seconds
  });

  // Top escrow users
  const { data: topUsersData } = useQuery({
    queryKey: ['topEscrowUsers'],
    queryFn: () => adminApi.getTopEscrowUsers(10),
    refetchInterval: 30_000,
  });

  // Mutation for updating time control presets
  const timeControlMutation = useMutation({
    mutationFn: (timeControlOptions: number[]) =>
      settingsApi.updateTimeControlPresets({ timeControlOptions }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['platformSettings'] });
      queryClient.invalidateQueries({ queryKey: ['timeControlPresets'] });
    },
  });

  // Withdraw platform fees mutation
  const withdrawFeesMutation = useMutation({
    mutationFn: () => adminApi.withdrawPlatformFees(),
    onSuccess: () => {
      refetchBlockchainStats();
    },
  });

  // Sync escrow balances mutation
  const syncBalancesMutation = useMutation({
    mutationFn: () => adminApi.syncEscrowBalances(),
    onSuccess: () => {
      // Refetch both blockchain stats and top users list
      refetchBlockchainStats();
      queryClient.invalidateQueries({ queryKey: ['topEscrowUsers'] });
    },
  });

  // Count change handlers
  const handleEntryFeeCountChange = (rawValue: string) => {
    if (rawValue === '') {
      setEntryFeeCount('');
      return;
    }
    const num = Math.max(1, Math.min(10, Number(rawValue)));
    setEntryFeeCount(num);
    setEntryFeeValues((prev) => {
      if (num > prev.length) {
        return [...prev, ...Array(num - prev.length).fill(0)];
      }
      return prev.slice(0, num);
    });
  };

  const handleTimeControlCountChange = (rawValue: string) => {
    if (rawValue === '') {
      setTimeControlCount('');
      return;
    }
    const num = Math.max(1, Math.min(10, Number(rawValue)));
    setTimeControlCount(num);
    setTimeControlValues((prev) => {
      if (num > prev.length) {
        return [...prev, ...Array(num - prev.length).fill(0)];
      }
      return prev.slice(0, num);
    });
  };

  const handleSaveEntryFees = () => {
    const options = entryFeeValues
      .filter((val) => val > 0)
      .sort((a, b) => a - b);

    if (options.length === 0) {
      alert('Please provide at least one valid entry fee option');
      return;
    }

    updateMutation.mutate(options);
  };

  const handleSaveTimeControls = () => {
    const options = timeControlValues
      .filter((val) => val > 0)
      .sort((a, b) => a - b);

    if (options.length === 0) {
      alert('Please provide at least one valid time control option');
      return;
    }

    timeControlMutation.mutate(options);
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

  const handleToggleWaitlist = () => {
    const newState = !waitlistEnabled;
    setWaitlistEnabled(newState);
    waitlistMutation.mutate(newState);
  };

  const handleSwitchNetwork = (network: 'base' | 'base-sepolia') => {
    setBlockchainNetwork(network);
    networkMutation.mutate(network);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 text-gold-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-6 md:mb-8">
        <div className="flex items-center gap-2 md:gap-3 mb-2">
          <Settings className="w-6 h-6 md:w-8 md:h-8 text-gold-accent" />
          <h1 className="text-2xl md:text-3xl font-bold text-white">Platform Settings</h1>
        </div>
        <p className="text-sm md:text-base text-gray-400">Configure platform-wide settings and preferences</p>
      </div>

      {/* Entry Fee Presets Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 md:p-6 mb-6"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <DollarSign className="w-5 h-5 md:w-6 md:h-6 text-gold-accent" />
          <h2 className="text-lg md:text-xl font-bold text-white">Entry Fee Presets</h2>
        </div>

        <p className="text-gray-400 text-sm mb-6">
          Configure the entry fee options that will be displayed to users when creating paid games.
          Set how many options and their values.
        </p>

        {/* Count Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Number of Options
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={entryFeeCount || ''}
            onChange={(e) => handleEntryFeeCountChange(e.target.value)}
            className="w-32 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent"
          />
        </div>

        {/* Dynamic Fee Inputs */}
        {typeof entryFeeCount === 'number' && entryFeeCount > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mb-6">
            {entryFeeValues.map((val, index) => (
              <div key={`entry-fee-${index}`}>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Option {index + 1} (USDC)
                </label>
                <input
                  type="number"
                  min="0"
                  max="10000"
                  step="1"
                  value={val || ''}
                  onChange={(e) => {
                    const newValues = [...entryFeeValues];
                    newValues[index] = Number(e.target.value);
                    setEntryFeeValues(newValues);
                  }}
                  placeholder="Enter amount"
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent placeholder:text-zinc-600"
                />
              </div>
            ))}
          </div>
        )}

        {/* Preview */}
        {entryFeeValues.filter((val) => val > 0).length > 0 && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-400 mb-3">Preview:</p>
            <div className="flex flex-wrap gap-3">
              {entryFeeValues
                .filter((val) => val > 0)
                .sort((a, b) => a - b)
                .map((preset, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gold-accent/10 border-2 border-gold-accent rounded-lg text-center min-w-[80px]"
                  >
                    <p className="text-2xl font-bold text-gold-accent">{preset}</p>
                    <p className="text-xs text-gray-400 mt-1">USDC</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Save Button */}
        <button
          onClick={handleSaveEntryFees}
          disabled={updateMutation.isPending}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
            Entry fee presets updated successfully!
          </motion.div>
        )}

        {updateMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            Failed to update settings. Please try again.
          </motion.div>
        )}
      </motion.div>

      {/* Time Control Presets Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.025 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 md:p-6 mb-6"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <Clock className="w-5 h-5 md:w-6 md:h-6 text-gold-accent" />
          <h2 className="text-lg md:text-xl font-bold text-white">Time Control Presets</h2>
        </div>

        <p className="text-gray-400 text-xs md:text-sm mb-4 md:mb-6">
          Configure the time control options displayed in the game creation modal.
          Values are in minutes.
        </p>

        {/* Count Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Number of Options
          </label>
          <input
            type="number"
            min="1"
            max="10"
            value={timeControlCount || ''}
            onChange={(e) => handleTimeControlCountChange(e.target.value)}
            className="w-32 px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent"
          />
        </div>

        {/* Dynamic Time Control Inputs */}
        {typeof timeControlCount === 'number' && timeControlCount > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mb-6">
            {timeControlValues.map((val, index) => (
              <div key={`time-control-${index}`}>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  Option {index + 1} (minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  max="120"
                  step="1"
                  value={val || ''}
                  onChange={(e) => {
                    const newValues = [...timeControlValues];
                    newValues[index] = Number(e.target.value);
                    setTimeControlValues(newValues);
                  }}
                  placeholder="Enter minutes"
                  className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg text-white focus:outline-none focus:border-gold-accent placeholder:text-zinc-600"
                />
              </div>
            ))}
          </div>
        )}

        {/* Preview */}
        {timeControlValues.filter((val) => val > 0).length > 0 && (
          <div className="mb-6">
            <p className="text-sm font-medium text-gray-400 mb-3">Preview:</p>
            <div className="flex flex-wrap gap-3">
              {timeControlValues
                .filter((val) => val > 0)
                .sort((a, b) => a - b)
                .map((minutes, index) => (
                  <div
                    key={index}
                    className="p-4 bg-gold-accent/10 border-2 border-gold-accent rounded-lg text-center min-w-[80px]"
                  >
                    <p className="text-2xl font-bold text-gold-accent">{minutes}</p>
                    <p className="text-xs text-gray-400 mt-1">mins</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Save Button */}
        <button
          onClick={handleSaveTimeControls}
          disabled={timeControlMutation.isPending}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {timeControlMutation.isPending ? (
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
        {timeControlMutation.isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
          >
            Time control presets updated successfully!
          </motion.div>
        )}

        {timeControlMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            Failed to update time control presets. Please try again.
          </motion.div>
        )}
      </motion.div>

      {/* Blockchain Platform Fee Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 md:p-6 mb-6"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <LinkIcon className="w-5 h-5 md:w-6 md:h-6 text-gold-accent" />
          <h2 className="text-lg md:text-xl font-bold text-white">Blockchain Platform Fee</h2>
        </div>

        <p className="text-gray-400 text-xs md:text-sm mb-4 md:mb-6">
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
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gold-accent hover:bg-gold-accent/90 text-black font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
              href={`${networkData?.blockExplorer || 'https://basescan.org'}/tx/${blockchainFeeMutation.data.txHash}`}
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

      {/* Blockchain Network Configuration Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.075 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 md:p-6 mb-6"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <Network className="w-5 h-5 md:w-6 md:h-6 text-gold-accent" />
          <h2 className="text-lg md:text-xl font-bold text-white">Blockchain Network Configuration</h2>
        </div>

        <p className="text-gray-400 text-xs md:text-sm mb-4 md:mb-6">
          Switch between Base Mainnet and Base Sepolia (testnet) for testing purposes.
          This changes the blockchain network used for all wallet operations and smart contract interactions.
        </p>

        {/* Current Network Status */}
        <div className="mb-6 p-4 bg-zinc-800 rounded-lg border border-zinc-700">
          <p className="text-sm text-gray-400 mb-3">Current Configuration:</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Network:</span>
              <span className="text-lg font-semibold text-white">
                {blockchainNetwork === 'base' ? 'Base Mainnet' : 'Base Sepolia (Testnet)'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Chain ID:</span>
              <span className="text-sm font-mono text-gold-accent">
                {networkData?.chainId || 'Loading...'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Contract Address:</span>
              <span className="text-sm font-mono text-gold-accent break-all">
                {networkData?.contractAddress ? (
                  <>
                    {networkData.contractAddress.slice(0, 6)}...{networkData.contractAddress.slice(-4)}
                  </>
                ) : (
                  'Loading...'
                )}
              </span>
            </div>
            {networkData?.blockExplorer && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Block Explorer:</span>
                <a
                  href={`${networkData.blockExplorer}/address/${networkData.contractAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-400 hover:underline flex items-center gap-1"
                >
                  View
                  <LinkIcon className="w-3 h-3" />
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Network Switch Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          <button
            onClick={() => handleSwitchNetwork('base')}
            disabled={networkMutation.isPending || blockchainNetwork === 'base'}
            className={`p-4 rounded-lg border-2 transition-all ${
              blockchainNetwork === 'base'
                ? 'border-gold-accent bg-gold-accent/10'
                : 'border-zinc-700 bg-zinc-800 hover:border-zinc-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white">Base Mainnet</h3>
              {blockchainNetwork === 'base' && (
                <span className="px-2 py-1 bg-gold-accent text-black text-xs font-semibold rounded">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400 mb-2">Production network for live operations</p>
            <p className="text-xs text-gray-500">Chain ID: 8453</p>
          </button>

          <button
            onClick={() => handleSwitchNetwork('base-sepolia')}
            disabled={networkMutation.isPending || blockchainNetwork === 'base-sepolia'}
            className={`p-4 rounded-lg border-2 transition-all ${
              blockchainNetwork === 'base-sepolia'
                ? 'border-gold-accent bg-gold-accent/10'
                : 'border-zinc-700 bg-zinc-800 hover:border-zinc-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-bold text-white">Base Sepolia</h3>
              {blockchainNetwork === 'base-sepolia' && (
                <span className="px-2 py-1 bg-gold-accent text-black text-xs font-semibold rounded">
                  ACTIVE
                </span>
              )}
            </div>
            <p className="text-sm text-gray-400 mb-2">Testnet for development and testing</p>
            <p className="text-xs text-gray-500">Chain ID: 84532</p>
          </button>
        </div>

        {/* Success Message */}
        {networkMutation.isSuccess && networkMutation.data && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
          >
            <p className="font-semibold mb-2">{networkMutation.data.message}</p>
            <div className="text-xs text-gray-400 space-y-1">
              <p>Network: {networkMutation.data.network}</p>
              <p>Chain ID: {networkMutation.data.networkInfo?.chainId}</p>
              <p>Contract: {networkMutation.data.contractAddress}</p>
            </div>
          </motion.div>
        )}

        {/* Error Message */}
        {networkMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            Failed to switch blockchain network. Please try again.
            {networkMutation.error instanceof Error && (
              <p className="text-xs mt-1">{networkMutation.error.message}</p>
            )}
          </motion.div>
        )}

        {/* Warning Message */}
        <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
          <p className="text-yellow-400 text-sm font-semibold mb-1">Important:</p>
          <p className="text-yellow-300 text-xs">
            Switching networks will immediately affect all wallet connections and blockchain operations.
            Make sure all users are aware before switching to mainnet.
          </p>
        </div>
      </motion.div>

      {/* 3. Waitlist Toggle Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 md:p-6 mb-6"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <Users className="w-5 h-5 md:w-6 md:h-6 text-gold-accent" />
          <h2 className="text-lg md:text-xl font-bold text-white">Waitlist Mode</h2>
        </div>

        <p className="text-gray-400 text-sm mb-6">
          Control waitlist access to the platform. When enabled, the "Play Now" button directs users to join the waitlist. When disabled, users can directly sign up and play.
        </p>

        {/* Current Status */}
        <div className="mb-6 p-4 bg-zinc-800 rounded-lg border border-zinc-700">
          <p className="text-sm text-gray-400 mb-2">Current Status:</p>
          <div className="flex items-center gap-2">
            {waitlistEnabled ? (
              <ToggleRight className="w-6 h-6 text-green-400" />
            ) : (
              <ToggleLeft className="w-6 h-6 text-gray-500" />
            )}
            <p className="text-lg font-semibold text-white">
              Waitlist is {waitlistEnabled ? 'Enabled' : 'Disabled'}
            </p>
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={handleToggleWaitlist}
          disabled={waitlistMutation.isPending}
          className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            waitlistEnabled
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-gold-accent hover:bg-gold-accent/90 text-black'
          }`}
        >
          {waitlistMutation.isPending ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              Updating...
            </>
          ) : waitlistEnabled ? (
            <>
              <ToggleLeft className="w-5 h-5" />
              Disable Waitlist
            </>
          ) : (
            <>
              <ToggleRight className="w-5 h-5" />
              Enable Waitlist
            </>
          )}
        </button>

        {/* Success Message */}
        {waitlistMutation.isSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-sm"
          >
            {waitlistMutation.data.message}
          </motion.div>
        )}

        {/* Error Message */}
        {waitlistMutation.isError && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm"
          >
            Failed to update waitlist status. Please try again.
          </motion.div>
        )}
      </motion.div>

      {/* 4. Blockchain Contract Management Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-zinc-900 border border-white-20 rounded-xl p-4 md:p-6"
      >
        <div className="flex items-center gap-2 md:gap-3 mb-4 md:mb-6">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Wallet className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-semibold text-white-primary">Blockchain Contract Management</h2>
            <p className="text-xs md:text-sm text-white-60">Monitor and manage smart contract funds</p>
          </div>
        </div>

        {/* Contract Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 mb-6">
          <div className="p-4 bg-zinc-800 rounded-lg border border-white-10">
            <p className="text-sm text-white-60 mb-1">Platform Fees Collected</p>
            <p className="text-2xl font-bold text-gold-accent">
              {blockchainStats?.data.collectedFees || '0'} USDC
            </p>
          </div>
          <div className="p-4 bg-zinc-800 rounded-lg border border-white-10">
            <p className="text-sm text-white-60 mb-1">Contract Total Balance</p>
            <p className="text-2xl font-bold text-white-primary">
              {blockchainStats?.data.contractBalance || '0'} USDC
            </p>
          </div>
        </div>

        {/* Withdraw Button */}
        <button
          onClick={() => withdrawFeesMutation.mutate()}
          disabled={withdrawFeesMutation.isPending || parseFloat(blockchainStats?.data.collectedFees || '0') === 0}
          className="w-full md:w-auto px-6 py-3 bg-gold-accent text-black-primary hover:bg-gold-accent/90 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg font-semibold transition-all flex items-center justify-center gap-2"
        >
          {withdrawFeesMutation.isPending ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Withdrawing...
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              Withdraw Platform Fees
            </>
          )}
        </button>

        {/* Success Message with TX Hash */}
        {withdrawFeesMutation.isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg"
          >
            <p className="text-green-400 text-sm mb-2">
              Successfully withdrawn {withdrawFeesMutation.data.data.amount} USDC
            </p>
            <a
              href={`${networkData?.blockExplorer || 'https://basescan.org'}/tx/${withdrawFeesMutation.data.data.txHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-400 hover:underline flex items-center gap-1"
            >
              View on Basescan
              <LinkIcon className="w-3 h-3" />
            </a>
          </motion.div>
        )}

        {/* Top 10 Users */}
        <div className="mt-6 md:mt-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 md:w-5 md:h-5 text-white-60" />
              <h3 className="text-base md:text-lg font-semibold text-white-primary">Top 10 Users by Escrow Balance</h3>
            </div>
            <button
              onClick={() => syncBalancesMutation.mutate()}
              disabled={syncBalancesMutation.isPending}
              className="px-3 py-2 bg-blue-500/10 hover:bg-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed border border-blue-500/30 rounded-lg text-blue-400 text-sm font-medium transition-all flex items-center gap-2"
              title="Sync balances from blockchain to database"
            >
              {syncBalancesMutation.isPending ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="hidden sm:inline">Syncing...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span className="hidden sm:inline">Refresh Balances</span>
                </>
              )}
            </button>
          </div>

          {/* Success Message */}
          {syncBalancesMutation.isSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg"
            >
              <p className="text-green-400 text-sm">
                Successfully synced {syncBalancesMutation.data.data.updated} users
                {syncBalancesMutation.data.data.skipped > 0 && ` (${syncBalancesMutation.data.data.skipped} unchanged)`}
                {syncBalancesMutation.data.data.errors > 0 && ` - ${syncBalancesMutation.data.data.errors} errors`}
              </p>
            </motion.div>
          )}

          {/* Error Message */}
          {syncBalancesMutation.isError && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg"
            >
              <p className="text-red-400 text-sm">
                Failed to sync balances. Please try again.
              </p>
            </motion.div>
          )}

          {/* Mobile: Card Layout */}
          <div className="block md:hidden space-y-3">
            {topUsersData?.data.map((user) => (
              <div key={user.id} className="p-4 bg-zinc-800 rounded-lg border border-white-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white-60">#{user.rank}</span>
                    <span className="font-semibold text-white-primary">{user.username}</span>
                  </div>
                  <span className="text-lg font-bold text-gold-accent">
                    {parseFloat(user.escrowBalance).toFixed(2)} USDC
                  </span>
                </div>
                <p className="text-xs font-mono text-white-60 break-all">
                  {user.walletAddress}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop: Table Layout */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-white-10">
                <tr className="text-white-60">
                  <th className="text-left py-2">#</th>
                  <th className="text-left py-2">Username</th>
                  <th className="text-left py-2">Wallet Address</th>
                  <th className="text-right py-2">Escrow Balance</th>
                </tr>
              </thead>
              <tbody className="text-white-primary">
                {topUsersData?.data.map((user) => (
                  <tr key={user.id} className="border-b border-white-10 hover:bg-white-5">
                    <td className="py-3">{user.rank}</td>
                    <td className="py-3 font-medium">{user.username}</td>
                    <td className="py-3 font-mono text-xs text-white-60">
                      {user.walletAddress.slice(0, 6)}...{user.walletAddress.slice(-4)}
                    </td>
                    <td className="py-3 text-right font-semibold text-gold-accent">
                      {parseFloat(user.escrowBalance).toFixed(2)} USDC
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
