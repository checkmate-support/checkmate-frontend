import { baseSepolia } from 'wagmi/chains';

/**
 * Supported Blockchain Networks
 */
export const SUPPORTED_CHAINS = [baseSepolia] as const;

/**
 * Default Chain for the Application
 */
export const DEFAULT_CHAIN = baseSepolia;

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
    ESCROW: '0x4AB3B2F79c0b1d2e6B01264Fc5e8B3971d40C763',
  },
  [CHAIN_IDS.BASE_MAINNET]: {
    ESCROW: '', // Will be deployed later
  },
} as const;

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
