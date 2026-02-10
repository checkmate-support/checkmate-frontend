import { useAccount, useDisconnect, useConnect } from 'wagmi';

/**
 * useWallet Hook
 * Simplified wallet connection state management
 * Wraps Wagmi's useAccount for easy access to wallet info
 */
export function useWallet() {
  const { address, isConnected, isConnecting, isDisconnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { connectors, connect } = useConnect();

  return {
    // Wallet state
    address,
    isConnected,
    isConnecting,
    isDisconnected,
    chain,

    // Actions
    disconnect,
    connect,
    connectors,

    // Derived state
    isWrongNetwork: isConnected && chain?.id !== 84532, // Base Sepolia
  };
}
