import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http, fallback } from 'viem';
import { base, baseSepolia } from 'wagmi/chains';

// Get environment variables
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;

// Validate required env vars
if (!projectId) {
  throw new Error('NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is required');
}

// Create Wagmi config with RainbowKit defaults
// Support BOTH Base Mainnet and Base Sepolia for dynamic network switching
export const config = getDefaultConfig({
  appName: 'Checkmate Arena',
  projectId,
  chains: [base, baseSepolia], // Support both networks
  ssr: false, // Disable SSR - WalletConnect requires browser APIs (indexedDB)
  transports: {
    // Base Mainnet transports
    [base.id]: fallback([
      http('https://mainnet.base.org'),                      // Primary: Official Base endpoint
      http('https://base.gateway.tenderly.co'),              // Fallback 1: Tenderly
      http('https://base-rpc.publicnode.com'),               // Fallback 2: PublicNode
    ]),
    // Base Sepolia transports
    [baseSepolia.id]: fallback([
      http('https://sepolia.base.org'),                      // Primary: Official Base Sepolia endpoint
      http('https://base-sepolia.gateway.tenderly.co'),      // Fallback 1: Tenderly
      http('https://base-sepolia-rpc.publicnode.com'),       // Fallback 2: PublicNode
    ]),
  },
});

// Export chains for easy access
export { base, baseSepolia };
