import { useQuery } from '@tanstack/react-query';
import { useAccount, useReadContract, useBalance as useWagmiBalance } from 'wagmi';
import { formatUnits } from 'viem';
import { walletApi } from '@/lib/api/wallet';
import { ESCROW_CONTRACT, USDC_CONTRACT } from '@/lib/web3/contracts';
import { USDC_DECIMALS } from '@/lib/web3/constants';

/**
 * useBalance Hook
 * Fetches user's wallet balance from both blockchain and backend
 */
export function useBalance() {
  const { address, isConnected, chain } = useAccount();

  // Chain validation - Base Mainnet Chain ID: 8453
  const isCorrectChain = chain?.id === 8453;

  // Log chain status for debugging
  if (isConnected && !isCorrectChain) {
    console.warn('⚠️ Wrong network detected!', {
      currentChain: chain?.name,
      currentChainId: chain?.id,
      expectedChain: 'Base',
      expectedChainId: 8453,
    });
  }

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
  const {
    data: usdcBalance,
    refetch: refetchUSDC,
    error: usdcError,
    isLoading: usdcLoading,
  } = useReadContract({
    address: USDC_CONTRACT.address,
    abi: USDC_CONTRACT.abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: isConnected && !!address && isCorrectChain,
      refetchInterval: 15_000, // poll every 15s to keep wallet USDC balance fresh
      retry: 3, // Retry 3 times on failure
    },
  });

  // Log USDC balance error
  if (usdcError) {
    console.error('❌ USDC Balance Read Error:', usdcError);
  }

  // Debug log for USDC balance
  if (isConnected && address) {
    console.log('🔍 USDC Balance Debug:', {
      address,
      chain: chain?.name,
      chainId: chain?.id,
      isCorrectChain,
      usdcBalance: usdcBalance ? usdcBalance.toString() : 'undefined',
      usdcBalanceType: typeof usdcBalance,
      isLoading: usdcLoading,
      hasError: !!usdcError,
    });
  }

  // Blockchain balance - Native ETH
  const { data: ethBalance, refetch: refetchETH } = useWagmiBalance({
    address: address,
    chainId: 8453, // Force Base Mainnet (prevents wrong network balance fetch)
    query: {
      enabled: isConnected && !!address,
      refetchInterval: 15_000, // poll every 15s to keep ETH balance fresh
    },
  });

  // Format blockchain balances
  const escrowBalanceFormatted = escrowBalance
    ? formatUnits(escrowBalance as bigint, USDC_DECIMALS)
    : '0';

  const usdcWalletBalanceFormatted = usdcBalance
    ? formatUnits(usdcBalance as bigint, USDC_DECIMALS)
    : '0';

  // Debug log formatted value
  if (isConnected && address && usdcBalance) {
    console.log('💰 USDC Formatted Balance:', {
      raw: usdcBalance.toString(),
      formatted: usdcWalletBalanceFormatted,
      decimals: USDC_DECIMALS,
    });
  }

  const ethWalletBalanceFormatted = ethBalance
    ? formatUnits(ethBalance.value, 18) // ETH has 18 decimals
    : '0';

  // Check if ETH balance is low (< 0.0005 ETH for gas)
  const isEthBalanceLow = ethBalance ? ethBalance.value < BigInt('500000000000000') : true; // < 0.0005 ETH

  // Refetch all balances
  const refetchAll = async () => {
    await Promise.all([refetchBackend(), refetchEscrow(), refetchUSDC(), refetchETH()]);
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
      eth: ethWalletBalanceFormatted,
      ethFormatted: `${parseFloat(ethWalletBalanceFormatted).toFixed(4)} ETH`,
      usdc: usdcWalletBalanceFormatted,
      usdcFormatted: `${usdcWalletBalanceFormatted} USDC`,
      isEthBalanceLow,
    },

    // Loading state
    isLoading: isBackendLoading,
    error: backendError,

    // Actions
    refetch: refetchAll,
    refetchBackend,
    refetchEscrow,
    refetchUSDC,
    refetchETH,
  };
}
