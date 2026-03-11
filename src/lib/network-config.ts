import { settingsApi, BlockchainNetworkResponse } from './api/settings';

let cachedNetworkConfig: BlockchainNetworkResponse | null = null;
let configPromise: Promise<BlockchainNetworkResponse> | null = null;

/**
 * Get blockchain network configuration from backend
 * Uses caching to avoid redundant API calls
 */
export async function getNetworkConfig(): Promise<BlockchainNetworkResponse> {
  // Return cached config if available
  if (cachedNetworkConfig) {
    return cachedNetworkConfig;
  }

  // Return existing promise if request is in flight
  if (configPromise) {
    return configPromise;
  }

  // Fetch config from backend
  configPromise = settingsApi
    .getBlockchainNetwork()
    .then((config) => {
      cachedNetworkConfig = config;
      configPromise = null;
      return config;
    })
    .catch((error) => {
      configPromise = null;
      throw error;
    });

  return configPromise;
}

/**
 * Clear cached network config
 * Call this after network switch to force refetch
 */
export function clearNetworkConfigCache() {
  cachedNetworkConfig = null;
  configPromise = null;
}

/**
 * Get chain ID from network configuration
 */
export async function getChainId(): Promise<number> {
  const config = await getNetworkConfig();
  return config.chainId;
}

/**
 * Get contract address from network configuration
 */
export async function getContractAddress(): Promise<string> {
  const config = await getNetworkConfig();
  return config.contractAddress;
}

/**
 * Get USDC token address from network configuration
 */
export async function getUsdcAddress(): Promise<string> {
  const config = await getNetworkConfig();
  return config.usdcAddress;
}

/**
 * Check if current network is mainnet
 */
export async function isMainnet(): Promise<boolean> {
  const config = await getNetworkConfig();
  return config.network === 'base';
}

/**
 * Check if current network is testnet
 */
export async function isTestnet(): Promise<boolean> {
  const config = await getNetworkConfig();
  return config.network === 'base-sepolia';
}
