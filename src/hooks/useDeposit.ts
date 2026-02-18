import { useState, useCallback, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { useMutation } from '@tanstack/react-query';
import { walletApi } from '@/lib/api/wallet';
import { ESCROW_CONTRACT, USDC_CONTRACT } from '@/lib/web3/contracts';
import { USDC_DECIMALS } from '@/lib/web3/constants';
import type { TokenType } from '@/types/wallet';

/**
 * useDeposit Hook
 * Handles USDC deposit to escrow contract
 * Step 1: Approve USDC spending
 * Step 2: Call depositUSDC on escrow contract
 * Step 3: Record transaction in backend
 */
export function useDeposit() {
  const { address } = useAccount();
  const [depositStep, setDepositStep] = useState<'idle' | 'approving' | 'depositing' | 'recording'>('idle');
  const [depositAmount, setDepositAmount] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  // Step 1: Approve USDC
  const {
    writeContract: approveWrite,
    data: approveHash,
    isPending: isApprovePending,
    error: approveError,
  } = useWriteContract();

  // Wait for approval confirmation
  const { isLoading: isApproveConfirming, isSuccess: isApproveConfirmed } =
    useWaitForTransactionReceipt({
      hash: approveHash,
    });

  // Step 2: Deposit USDC
  const {
    writeContract: depositWrite,
    data: depositHash,
    isPending: isDepositPending,
    error: depositError,
  } = useWriteContract();

  // Wait for deposit confirmation
  const { isLoading: isDepositConfirming, isSuccess: isDepositConfirmed } =
    useWaitForTransactionReceipt({
      hash: depositHash,
    });

  // Step 3: Record in backend
  const recordMutation = useMutation({
    mutationFn: (data: { amount: string; token: TokenType; txHash: string }) =>
      walletApi.recordDeposit(data),
  });

  // Auto-trigger deposit after approval confirms
  useEffect(() => {
    if (isApproveConfirmed && depositAmount && depositStep === 'approving') {
      setDepositStep('depositing');
      const amountInUnits = parseUnits(depositAmount, USDC_DECIMALS);

      depositWrite({
        address: ESCROW_CONTRACT.address,
        abi: ESCROW_CONTRACT.abi,
        functionName: 'depositUSDC',
        args: [amountInUnits],
      });
    }
  }, [isApproveConfirmed, depositAmount, depositStep, depositWrite]);

  // Auto-record after deposit confirms
  useEffect(() => {
    if (isDepositConfirmed && depositHash && depositAmount && depositStep === 'depositing') {
      setDepositStep('recording');
      setTxHash(depositHash);

      recordMutation.mutate({
        amount: depositAmount,
        tokenType: 'USDC',
        txHash: depositHash,
      });
    }
  }, [isDepositConfirmed, depositHash, depositAmount, depositStep, recordMutation]);

  // Mark as complete after recording
  useEffect(() => {
    if (recordMutation.isSuccess && depositStep === 'recording') {
      setDepositStep('idle');
      setDepositAmount(null);
    }
  }, [recordMutation.isSuccess, depositStep]);

  /**
   * Main deposit function
   * Initiates approval transaction, rest is handled by useEffects
   */
  const deposit = useCallback(
    async (amount: string) => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      const amountInUnits = parseUnits(amount, USDC_DECIMALS);

      try {
        // Store amount for later steps
        setDepositAmount(amount);

        // Step 1: Approve USDC (subsequent steps handled by useEffects)
        setDepositStep('approving');
        approveWrite({
          address: USDC_CONTRACT.address,
          abi: USDC_CONTRACT.abi,
          functionName: 'approve',
          args: [ESCROW_CONTRACT.address, amountInUnits],
        });
      } catch (error) {
        setDepositStep('idle');
        setDepositAmount(null);
        throw error;
      }
    },
    [address, approveWrite]
  );

  return {
    deposit,
    isPending:
      depositStep !== 'idle' ||
      isApprovePending ||
      isApproveConfirming ||
      isDepositPending ||
      isDepositConfirming ||
      recordMutation.isPending,
    isSuccess: isDepositConfirmed && recordMutation.isSuccess,
    error: approveError || depositError || recordMutation.error,
    depositStep,
    txHash,
    approveHash,
    depositHash,
    // Individual step statuses for debugging
    isApproveConfirmed,
    isDepositConfirmed,
  };
}
