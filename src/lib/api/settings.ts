import { apiClient } from './client';

export interface EntryFeePresetsResponse {
  entryFeeOptions: number[];
}

export interface UpdateEntryFeePresetsDto {
  entryFeeOptions: number[];
}

export interface TimeControlPresetsResponse {
  timeControlOptions: number[];
}

export interface UpdateTimeControlPresetsDto {
  timeControlOptions: number[];
}

export interface PlatformSettings {
  id: string;
  platformFeePercentage: string;
  entryFeeOptions: number[];
  timeControlOptions: number[];
  minDepositAmount: string;
  minWithdrawalAmount: string;
  maxWithdrawalAmount: string | null;
  withdrawalEnabled: boolean;
  depositEnabled: boolean;
  matchmakingTimeoutSeconds: number;
  gameAcceptanceTimeoutSeconds: number;
  blockchainEnabled: boolean;
  stripeEnabled: boolean;
  waitlistEnabled: boolean;
  updatedBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBlockchainFeeResponse {
  message: string;
  txHash: string;
  oldFee: number;
  newFee: number;
  gasCost: string;
  adminId: string;
}

export interface BlockchainFeeResponse {
  feeInBasisPoints: number;
  feeInPercent: number;
}

export interface BlockchainNetworkResponse {
  network: 'base' | 'base-sepolia';
  chainId: number;
  chainName: string;
  usdcAddress: string;
  contractAddress: string;
  adminWallet?: string;
  blockExplorer?: string;
}

export interface UpdateBlockchainNetworkDto {
  network: 'base' | 'base-sepolia';
  contractAddress?: string;
}

export const settingsApi = {
  /**
   * Get entry fee preset options (PUBLIC - no auth)
   */
  async getEntryFeePresets(): Promise<number[]> {
    const response = await apiClient.get<EntryFeePresetsResponse>(
      '/settings/entry-fee-presets',
    );
    return response.data.entryFeeOptions;
  },

  /**
   * Update entry fee presets (ADMIN only)
   */
  async updateEntryFeePresets(data: UpdateEntryFeePresetsDto): Promise<void> {
    await apiClient.put('/admin/settings/entry-fee-presets', data);
  },

  /**
   * Get time control preset options (PUBLIC - no auth)
   */
  async getTimeControlPresets(): Promise<number[]> {
    const response = await apiClient.get<TimeControlPresetsResponse>(
      '/settings/time-control-presets',
    );
    return response.data.timeControlOptions;
  },

  /**
   * Update time control presets (ADMIN only)
   */
  async updateTimeControlPresets(data: UpdateTimeControlPresetsDto): Promise<void> {
    await apiClient.put('/admin/settings/time-control-presets', data);
  },

  /**
   * Get current blockchain platform fee (ADMIN only)
   * Reads fee from smart contract
   */
  async getBlockchainPlatformFee(): Promise<BlockchainFeeResponse> {
    const response = await apiClient.get<BlockchainFeeResponse>(
      '/admin/settings/platform-fee-blockchain',
    );
    return response.data;
  },

  /**
   * Update blockchain platform fee (ADMIN only)
   * Calls smart contract to update fee percentage
   */
  async updateBlockchainPlatformFee(
    newFeeInBasisPoints: number,
  ): Promise<UpdateBlockchainFeeResponse> {
    const response = await apiClient.put<UpdateBlockchainFeeResponse>(
      '/admin/settings/platform-fee-blockchain',
      { newFeeInBasisPoints },
    );
    return response.data;
  },

  /**
   * Get all platform settings (ADMIN only)
   */
  async getPlatformSettings(): Promise<PlatformSettings> {
    const response = await apiClient.get<PlatformSettings>('/admin/settings');
    return response.data;
  },

  /**
   * Get waitlist enabled status (PUBLIC - no auth)
   */
  async getWaitlistEnabled(): Promise<boolean> {
    const response = await apiClient.get<{ waitlistEnabled: boolean }>(
      '/settings/waitlist-enabled',
    );
    return response.data.waitlistEnabled;
  },

  /**
   * Update waitlist enabled status (ADMIN only)
   */
  async updateWaitlistEnabled(enabled: boolean): Promise<{ waitlistEnabled: boolean; message: string }> {
    const response = await apiClient.put<{ waitlistEnabled: boolean; message: string }>(
      '/admin/settings/waitlist-enabled',
      { enabled },
    );
    return response.data;
  },

  /**
   * Get current blockchain network configuration (PUBLIC - no auth)
   * Used by frontend to determine which network to connect to
   */
  async getBlockchainNetwork(): Promise<BlockchainNetworkResponse> {
    const response = await apiClient.get<BlockchainNetworkResponse>(
      '/settings/blockchain-network',
    );
    return response.data;
  },

  /**
   * Update blockchain network (ADMIN only)
   * Switches between testnet (base-sepolia) and mainnet (base)
   */
  async updateBlockchainNetwork(
    data: UpdateBlockchainNetworkDto,
  ): Promise<any> {
    const response = await apiClient.put(
      '/admin/settings/blockchain-network',
      data,
    );
    return response.data;
  },
};
