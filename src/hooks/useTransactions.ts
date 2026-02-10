import { useQuery } from '@tanstack/react-query';
import { useAccount } from 'wagmi';
import { walletApi } from '@/lib/api/wallet';

/**
 * useTransactions Hook
 * Fetches user's transaction history from backend
 */
export function useTransactions(page = 1, limit = 20) {
  const { address, isConnected } = useAccount();

  const {
    data: transactions,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['wallet', 'transactions', address, page, limit],
    queryFn: () => walletApi.getTransactions(page, limit),
    enabled: isConnected && !!address,
    staleTime: 30 * 1000, // 30 seconds
  });

  return {
    transactions: transactions || [],
    isLoading,
    error,
    refetch,
  };
}
