import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { baseSepolia } from 'wagmi/chains';

// Get environment variables
const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID!;
const alchemyId = process.env.NEXT_PUBLIC_ALCHEMY_ID;

// Validate required env vars
if (!projectId) {
  throw new Error('NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID is required');
}

// Create Wagmi config with RainbowKit defaults
export const config = getDefaultConfig({
  appName: 'Checkmate Arena',
  projectId,
  chains: [baseSepolia],
  ssr: false, // Disable SSR - WalletConnect requires browser APIs (indexedDB)
});

// Export chain for easy access
export { baseSepolia };
