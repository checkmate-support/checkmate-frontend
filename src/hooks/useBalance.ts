import { useQuery } from '@tanstack/react-query';
import { useAccount, useReadContract } from 'wagmi';
import { formatUnits } from 'viem';
import { walletApi } from '@/lib/api/wallet';
import { ESCROW_CONTRACT, USDC_CONTRACT } from '@/lib/web3/contracts';
import { USDC_DECIMALS } from '@/lib/web3/constants';

/**
 * useBalance Hook
 * Fetches user's wallet balance from both blockchain and backend
 */
export function useBalance() {
  const { address, isConnected } = useAccount();

  // Backend balance (database)
  const {
    data: backendBalance,
    isLoading: isBackendLoading,
    error: backendError,
    refetch: refetchBackend,
  } = useQuery({
    queryKey: ['wallet', 'balance', address],
    queryFn: () => walletApi.getBalance(),
    enabled: isConnected && !!address,
    staleTime: 10 * 1000, // 10 seconds
  });

  // Blockchain balance - Escrow contract
  const { data: escrowBalance, refetch: refetchEscrow } = useReadContract({
    address: ESCROW_CONTRACT.address,
    abi: ESCROW_CONTRACT.abi,
    functionName: 'getBalance',
    args: address ? [address] : undefined,
    query: {
      enabled: isConnected && !!address,
      refetchInterval: 15_000, // poll every 15s to keep escrow balance fresh
    },
  });

  // Blockchain balance - USDC token
  const { data: usdcBalance, refetch: refetchUSDC } = useReadContract({
    address: USDC_CONTRACT.address,
    abi: USDC_CONTRACT.abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: isConnected && !!address,
      refetchInterval: 15_000, // poll every 15s to keep wallet USDC balance fresh
    },
  });

  // Format blockchain balances
  const escrowBalanceFormatted = escrowBalance
    ? formatUnits(escrowBalance as bigint, USDC_DECIMALS)
    : '0';

  const usdcWalletBalanceFormatted = usdcBalance
    ? formatUnits(usdcBalance as bigint, USDC_DECIMALS)
    : '0';

  // Refetch all balances
  const refetchAll = async () => {
    await Promise.all([refetchBackend(), refetchEscrow(), refetchUSDC()]);
  };

  return {
    // Backend balance (synced from blockchain)
    backend: {
      eth: backendBalance?.ethBalanceFormatted || '0 ETH',
      usdc: backendBalance?.usdcBalanceFormatted || '0 USDC',
      raw: backendBalance,
    },

    // Blockchain balance (escrow contract)
    escrow: {
      usdc: escrowBalanceFormatted,
      usdcFormatted: `${escrowBalanceFormatted} USDC`,
    },

    // Wallet balance (direct from wallet)
    wallet: {
      usdc: usdcWalletBalanceFormatted,
      usdcFormatted: `${usdcWalletBalanceFormatted} USDC`,
    },

    // Loading state
    isLoading: isBackendLoading,
    error: backendError,

    // Actions
    refetch: refetchAll,
    refetchBackend,
    refetchEscrow,
    refetchUSDC,
  };
}
