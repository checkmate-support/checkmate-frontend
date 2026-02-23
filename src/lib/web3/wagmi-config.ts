import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http, fallback } from 'viem';
import { baseSepolia } from 'wagmi/chains';

// Get environment variables
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;

// Validate required env vars
if (!projectId) {
  throw new Error('NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is required');
}

// Create Wagmi config with RainbowKit defaults
// Using fallback RPC pattern for maximum reliability
export const config = getDefaultConfig({
  appName: 'Checkmate Arena',
  projectId,
  chains: [baseSepolia],
  ssr: false, // Disable SSR - WalletConnect requires browser APIs (indexedDB)
  transports: {
    [baseSepolia.id]: fallback([
      http('https://sepolia.base.org'),                      // Primary: Official Base endpoint
      http('https://base-sepolia-rpc.publicnode.com'),       // Fallback 1: PublicNode
      http('https://base-sepolia.gateway.tatum.io'),         // Fallback 2: Tatum
    ]),
  },
});

// Export chain for easy access
export { baseSepolia };
