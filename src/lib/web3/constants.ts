import { base, baseSepolia } from 'wagmi/chains';

/**
 * Get supported chains dynamically based on backend configuration
 * For now, we support both mainnet and testnet
 */
export const SUPPORTED_CHAINS = [base, baseSepolia] as const;

/**
 * Default Chain for the Application
 * This will be dynamically determined by backend configuration
 */
export const DEFAULT_CHAIN = baseSepolia; // Default to testnet for safety

/**
 * Chain IDs
 */
export const CHAIN_IDS = {
  BASE_SEPOLIA: 84532,
  BASE_MAINNET: 8453, // For future production deployment
} as const;

/**
 * Token Addresses by Chain
 */
export const TOKEN_ADDRESSES = {
  [CHAIN_IDS.BASE_SEPOLIA]: {
    USDC: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
  },
  [CHAIN_IDS.BASE_MAINNET]: {
    USDC: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', // Base Mainnet USDC (for future)
  },
} as const;

/**
 * Contract Addresses by Chain
 */
export const CONTRACT_ADDRESSES = {
  [CHAIN_IDS.BASE_SEPOLIA]: {
    ESCROW: (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x941f66D8B47d7A6B2ccfC64671fF55E0cD0Bc6C7') as `0x${string}`,
  },
  [CHAIN_IDS.BASE_MAINNET]: {
    ESCROW: (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '0x0088B015f6eBE496DaF72Cc886E58d99DB1549A3') as `0x${string}`,
  },
};

/**
 * USDC Token Decimals
 */
export const USDC_DECIMALS = 6;

/**
 * Platform Fee (in basis points)
 * 500 = 5%
 */
export const PLATFORM_FEE_BPS = 500;

/**
 * Block Explorer URLs
 */
export const BLOCK_EXPLORERS = {
  [CHAIN_IDS.BASE_SEPOLIA]: 'https://sepolia.basescan.org',
  [CHAIN_IDS.BASE_MAINNET]: 'https://basescan.org',
} as const;
