import { useAccount, useDisconnect, useConnect } from 'wagmi';
import { useChainId } from './use-network-config';

/**
 * useWallet Hook
 * Simplified wallet connection state management
 * Wraps Wagmi's useAccount for easy access to wallet info
 */
export function useWallet() {
  const { address, isConnected, isConnecting, isDisconnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { connectors, connect } = useConnect();
  const expectedChainId = useChainId();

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

    // Derived state - dynamically check based on backend network config
    isWrongNetwork: isConnected && expectedChainId ? chain?.id !== expectedChainId : false,
  };
}
