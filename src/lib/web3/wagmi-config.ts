import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http } from 'wagmi';
import { baseSepolia } from 'wagmi/chains';

// Get environment variables
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;

// Validate required env vars
if (!projectId) {
  throw new Error('NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is required');
}

// Create Wagmi config with RainbowKit defaults
// Using public Base Sepolia RPC - Alchemy is used server-side only (no CORS issues)
export const config = getDefaultConfig({
  appName: 'Checkmate Arena',
  projectId,
  chains: [baseSepolia],
  ssr: false, // Disable SSR - WalletConnect requires browser APIs (indexedDB)
  transports: {
    [baseSepolia.id]: http('https://base-sepolia-public.nodies.app'),
  },
});

// Export chain for easy access
export { baseSepolia };
