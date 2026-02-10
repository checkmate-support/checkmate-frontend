import { useState, useCallback } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { useMutation } from '@tanstack/react-query';
import { walletApi } from '@/lib/api/wallet';
import { ESCROW_CONTRACT } from '@/lib/web3/contracts';
import { USDC_DECIMALS } from '@/lib/web3/constants';
import type { TokenType } from '@/types/wallet';

/**
 * useWithdraw Hook
 * Handles USDC withdrawal from escrow contract to user's wallet
 * Step 1: Call withdrawUSDC on escrow contract
 * Step 2: Record transaction in backend
 */
export function useWithdraw() {
  const { address } = useAccount();
  const [withdrawStep, setWithdrawStep] = useState<'idle' | 'withdrawing' | 'recording'>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);

  // Step 1: Withdraw USDC
  const {
    writeContract: withdrawWrite,
    data: withdrawHash,
    isPending: isWithdrawPending,
    error: withdrawError,
  } = useWriteContract();

  // Wait for withdrawal confirmation
  const { isLoading: isWithdrawConfirming, isSuccess: isWithdrawConfirmed } =
    useWaitForTransactionReceipt({
      hash: withdrawHash,
    });

  // Step 2: Record in backend
  const recordMutation = useMutation({
    mutationFn: (data: { amount: string; token: TokenType; walletAddress: string }) =>
      walletApi.recordWithdraw(data),
  });

  /**
   * Main withdraw function
   * Orchestrates withdraw → record
   */
  const withdraw = useCallback(
    async (amount: string) => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      const amountInUnits = parseUnits(amount, USDC_DECIMALS);

      try {
        // Step 1: Withdraw USDC
        setWithdrawStep('withdrawing');
        await withdrawWrite({
          address: ESCROW_CONTRACT.address,
          abi: ESCROW_CONTRACT.abi,
          functionName: 'withdrawUSDC',
          args: [amountInUnits],
        });

        // Hash will be available in withdrawHash from useWriteContract
        // Note: withdrawHash will be set by useWriteContract after successful call
        setWithdrawStep('idle');
      } catch (error) {
        setWithdrawStep('idle');
        throw error;
      }
    },
    [address, withdrawWrite, recordMutation]
  );

  return {
    withdraw,
    isPending:
      withdrawStep !== 'idle' ||
      isWithdrawPending ||
      isWithdrawConfirming ||
      recordMutation.isPending,
    isSuccess: isWithdrawConfirmed && recordMutation.isSuccess,
    error: withdrawError || recordMutation.error,
    withdrawStep,
    txHash,
    withdrawHash,
  };
}
