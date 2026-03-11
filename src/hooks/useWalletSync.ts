import { useEffect, useRef, useState } from 'react';
import { useAccount, useSignMessage, useDisconnect } from 'wagmi';
import { walletApi } from '@/lib/api/wallet';
import { useAuth } from '@/contexts/AuthContext';
import { getAccessToken } from '@/lib/api/client';

/**
 * useWalletSync
 *
 * Automatically syncs the connected wallet address to the backend.
 * When a user connects their wallet via RainbowKit:
 *   1. Checks if this address is already saved in the DB
 *   2. If not, prompts the user to sign a message (EIP-191)
 *   3. Calls POST /wallet/connect to save the address
 *
 * This hook should be mounted once in the dashboard layout.
 */
export function useWalletSync() {
  const { address, isConnected } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const { disconnect } = useDisconnect();
  const { user, isLoading: authLoading } = useAuth();

  const [isSyncing, setIsSyncing] = useState(false);
  const [isSynced, setIsSynced] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Track which address we last synced to avoid re-triggering
  const lastSyncedAddress = useRef<string | null>(null);

  useEffect(() => {
    if (!isConnected || !address) {
      // Reset sync state when wallet disconnects
      setIsSynced(false);
      setSyncError(null);
      lastSyncedAddress.current = null;
      return;
    }

    // Skip if we already synced this address in this session
    if (lastSyncedAddress.current === address) {
      return;
    }

    const syncWallet = async () => {
      // Skip backend sync if user is not authenticated - wallet stays connected
      const token = getAccessToken();
      if (!token || !user) return;

      setIsSyncing(true);
      setSyncError(null);

      try {
        // Check if this address is already saved in the DB
        const status = await walletApi.getWalletConnected();

        if (status.connected && status.walletAddress?.toLowerCase() === address.toLowerCase()) {
          // Already synced - nothing to do
          setIsSynced(true);
          lastSyncedAddress.current = address;
          return;
        }

        // Ask user to sign a message to prove wallet ownership
        const message = `Connect wallet to Checkmate Arena\n\nAddress: ${address}\nTimestamp: ${Date.now()}`;

        const signature = await signMessageAsync({ message });

        // Save to backend
        await walletApi.connectWallet({
          walletAddress: address,
          message,
          signature,
        });

        setIsSynced(true);
        lastSyncedAddress.current = address;
      } catch (error: any) {
        // Only disconnect if the user explicitly rejected the signature request
        if (error?.message?.includes('User rejected') || error?.code === 4001) {
          setSyncError('Signature required to connect wallet. Please sign the message.');
          disconnect();
          lastSyncedAddress.current = null;
        } else {
          // For API errors (401, network failure, etc.) keep the wallet connected
          // The user can retry by disconnecting and reconnecting manually
          setSyncError('Failed to sync wallet with backend. Please try again.');
          // Do NOT disconnect - preserves wallet connection state
        }
      } finally {
        setIsSyncing(false);
      }
    };

    syncWallet();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isConnected, address, signMessageAsync, user, authLoading]);

  return { isSyncing, isSynced, syncError };
}
