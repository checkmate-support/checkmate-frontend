'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { ReactNode, useState, useEffect } from 'react';
import { config, base, baseSepolia } from '@/lib/web3/wagmi-config';
import { useWalletSync } from '@/hooks/useWalletSync';
import { AuthProvider } from '@/contexts/AuthContext';
import { useNetworkConfig } from '@/hooks/use-network-config';

import '@rainbow-me/rainbowkit/styles.css';

// Inner component that uses Wagmi hooks - must be inside WagmiProvider
function WalletSyncProvider({ children }: { children: ReactNode }) {
  useWalletSync();
  return <>{children}</>;
}

// Component to dynamically set initial chain based on backend config
function DynamicRainbowKitProvider({ children }: { children: ReactNode }) {
  const { data: networkConfig, isLoading } = useNetworkConfig();
  const [initialChain, setInitialChain] = useState<typeof base | typeof baseSepolia>(baseSepolia); // Default to testnet

  useEffect(() => {
    if (networkConfig) {
      // Set initial chain based on backend configuration
      const newChain = networkConfig.network === 'base' ? base : baseSepolia;
      setInitialChain(newChain);
    }
  }, [networkConfig]);

  if (isLoading) {
    // Show loading state while fetching network config
    return <>{children}</>;
  }

  return (
    <RainbowKitProvider initialChain={initialChain}>
      {children}
    </RainbowKitProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <DynamicRainbowKitProvider>
          <AuthProvider>
            <WalletSyncProvider>{children}</WalletSyncProvider>
          </AuthProvider>
        </DynamicRainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
