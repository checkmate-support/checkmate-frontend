'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { ReactNode, useState } from 'react';
import { config } from '@/lib/web3/wagmi-config';
import { useWalletSync } from '@/hooks/useWalletSync';
import { AuthProvider } from '@/contexts/AuthContext';

import '@rainbow-me/rainbowkit/styles.css';

// Inner component that uses Wagmi hooks - must be inside WagmiProvider
function WalletSyncProvider({ children }: { children: ReactNode }) {
  useWalletSync();
  return <>{children}</>;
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
        <RainbowKitProvider>
          <AuthProvider>
            <WalletSyncProvider>{children}</WalletSyncProvider>
          </AuthProvider>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
