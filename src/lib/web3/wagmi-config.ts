import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http, fallback } from 'viem';
import { base } from 'wagmi/chains';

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
  chains: [base],
  ssr: false, // Disable SSR - WalletConnect requires browser APIs (indexedDB)
  transports: {
    [base.id]: fallback([
      http('https://mainnet.base.org'),                      // Primary: Official Base endpoint
      http('https://base.gateway.tenderly.co'),              // Fallback 1: Tenderly
      http('https://base-rpc.publicnode.com'),               // Fallback 2: PublicNode
    ]),
  },
});

// Export chain for easy access
export { base };
