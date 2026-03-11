import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/lib/api/settings';

/**
 * React hook to fetch and use blockchain network configuration
 *
 * Usage:
 * const { data: networkConfig, isLoading } = useNetworkConfig();
 * const chainId = networkConfig?.chainId;
 */
export function useNetworkConfig() {
  return useQuery({
    queryKey: ['networkConfig'],
    queryFn: () => settingsApi.getBlockchainNetwork(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });
}

/**
 * Hook to get current chain ID
 */
export function useChainId(): number | undefined {
  const { data } = useNetworkConfig();
  return data?.chainId;
}

/**
 * Hook to get current contract address
 */
export function useContractAddress(): string | undefined {
  const { data } = useNetworkConfig();
  return data?.contractAddress;
}

/**
 * Hook to get current USDC address
 */
export function useUsdcAddress(): string | undefined {
  const { data } = useNetworkConfig();
  return data?.usdcAddress;
}

/**
 * Hook to check if current network is mainnet
 */
export function useIsMainnet(): boolean {
  const { data } = useNetworkConfig();
  return data?.network === 'base';
}

/**
 * Hook to check if current network is testnet
 */
export function useIsTestnet(): boolean {
  const { data } = useNetworkConfig();
  return data?.network === 'base-sepolia';
}
