import { useState, useCallback, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { useMutation } from '@tanstack/react-query';
import { walletApi } from '@/lib/api/wallet';
import { ESCROW_CONTRACT } from '@/lib/web3/contracts';
import { USDC_DECIMALS } from '@/lib/web3/constants';
import type { TokenType } from '@/types/wallet';
import { useContractAddress } from '@/hooks/use-network-config';

/**
 * useWithdraw Hook
 * Handles USDC withdrawal from escrow contract to user's wallet
 * Step 1: Call withdrawUSDC on escrow contract
 * Step 2: Wait for confirmation
 * Step 3: Record transaction in backend
 */
export function useWithdraw() {
  const { address } = useAccount();
  const dynamicEscrowAddress = useContractAddress();
  const escrowAddress = (dynamicEscrowAddress || ESCROW_CONTRACT.address) as `0x${string}`;
  const [withdrawStep, setWithdrawStep] = useState<'idle' | 'withdrawing' | 'recording'>('idle');
  const [withdrawAmount, setWithdrawAmount] = useState<string | null>(null);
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
    mutationFn: (data: { amount: string; token: TokenType; walletAddress: string; txHash: string }) =>
      walletApi.recordWithdraw(data),
  });

  // Auto-record after withdrawal confirms
  useEffect(() => {
    if (isWithdrawConfirmed && withdrawHash && withdrawAmount && withdrawStep === 'withdrawing') {
      setWithdrawStep('recording');
      setTxHash(withdrawHash);

      recordMutation.mutate({
        amount: withdrawAmount,
        token: 'USDC' as TokenType,
        walletAddress: address || '',
        txHash: withdrawHash,
      });
    }
  }, [isWithdrawConfirmed, withdrawHash, withdrawAmount, withdrawStep, recordMutation, address]);

  // Mark as complete after recording
  useEffect(() => {
    if (recordMutation.isSuccess && withdrawStep === 'recording') {
      setWithdrawStep('idle');
      setWithdrawAmount(null);
    }
  }, [recordMutation.isSuccess, withdrawStep]);

  /**
   * Main withdraw function
   * Stores amount and triggers on-chain call; rest is handled by useEffects
   */
  const withdraw = useCallback(
    (amount: string) => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      const amountInUnits = parseUnits(amount, USDC_DECIMALS);

      // Store amount for useEffect to pick up after confirmation
      setWithdrawAmount(amount);
      setWithdrawStep('withdrawing');

      withdrawWrite({
        address: escrowAddress,
        abi: ESCROW_CONTRACT.abi,
        functionName: 'withdrawUSDC',
        args: [amountInUnits],
        gas: BigInt(150000), // Explicit gas limit to bypass RPC estimation failures
      });
    },
    [address, withdrawWrite]
  );

  // Error message formatting (matches useDeposit pattern)
  const getErrorMessage = (error: any): string | null => {
    if (!error) return null;

    const errorMessage = error.message || error.toString();

    // User rejection (MetaMask cancel)
    if (
      error.code === 4001 ||
      error.name === 'UserRejectedRequestError' ||
      errorMessage.includes('User rejected') ||
      errorMessage.includes('User denied transaction')
    ) {
      return 'Transaction cancelled. Please try again when ready.';
    }

    // Insufficient gas
    if (
      errorMessage.includes('insufficient funds') ||
      errorMessage.includes('INSUFFICIENT_FUNDS') ||
      errorMessage.includes('gas required exceeds allowance')
    ) {
      return 'Insufficient ETH for gas fees. Please get testnet ETH from faucet.';
    }

    // Network errors
    if (errorMessage.includes('network') || errorMessage.includes('Network')) {
      return 'Network error. Please check your connection and try again.';
    }

    // Generic fallback
    return 'Withdrawal failed. Please try again.';
  };

  const finalError = withdrawError || recordMutation.error;

  return {
    withdraw,
    isPending:
      withdrawStep !== 'idle' ||
      isWithdrawPending ||
      isWithdrawConfirming ||
      recordMutation.isPending,
    isSuccess: isWithdrawConfirmed && recordMutation.isSuccess,
    error: withdrawError || recordMutation.error,
    errorMessage: getErrorMessage(finalError),
    withdrawStep,
    txHash,
    withdrawHash,
    isWithdrawConfirmed,
  };
}
