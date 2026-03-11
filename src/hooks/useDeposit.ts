import { useState, useCallback, useEffect } from 'react';
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits } from 'viem';
import { useMutation } from '@tanstack/react-query';
import { walletApi } from '@/lib/api/wallet';
import { useBalance } from '@/hooks/useBalance';
import { ESCROW_CONTRACT, USDC_CONTRACT } from '@/lib/web3/contracts';
import { USDC_DECIMALS } from '@/lib/web3/constants';
import { useContractAddress, useUsdcAddress } from '@/hooks/use-network-config';

/**
 * useDeposit Hook
 * Handles USDC deposit to escrow contract
 * Step 1: Approve USDC spending
 * Step 2: Call depositUSDC on escrow contract
 * Step 3: Record transaction in backend
 */
export function useDeposit() {
  const { address } = useAccount();
  const { refetchEscrow, refetchUSDC, wallet } = useBalance();
  // Dynamic contract addresses from backend network config
  const dynamicEscrowAddress = useContractAddress();
  const dynamicUsdcAddress = useUsdcAddress();
  const escrowAddress = (dynamicEscrowAddress || ESCROW_CONTRACT.address) as `0x${string}`;
  const usdcAddress = (dynamicUsdcAddress || USDC_CONTRACT.address) as `0x${string}`;
  const [depositStep, setDepositStep] = useState<'idle' | 'approving' | 'depositing' | 'recording'>('idle');
  const [depositAmount, setDepositAmount] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [ethBalanceError, setEthBalanceError] = useState<string | null>(null);

  // Step 1: Approve USDC
  const {
    writeContract: approveWrite,
    data: approveHash,
    isPending: isApprovePending,
    error: approveError,
    reset: approveReset,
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
    reset: depositReset,
  } = useWriteContract();

  // Wait for deposit confirmation
  const { isLoading: isDepositConfirming, isSuccess: isDepositConfirmed } =
    useWaitForTransactionReceipt({
      hash: depositHash,
    });

  // Step 3: Record in backend
  const recordMutation = useMutation({
    mutationFn: (data: { amount: number; tokenType: 'USDC'; txHash: string }) =>
      walletApi.recordDeposit(data),
  });

  // Auto-trigger deposit after approval confirms (with delay for state propagation)
  useEffect(() => {
    if (isApproveConfirmed && depositAmount && depositStep === 'approving') {
      // Add 2-second delay to ensure approval is propagated through RPC nodes
      const timer = setTimeout(() => {
        setDepositStep('depositing');
        const amountInUnits = parseUnits(depositAmount, USDC_DECIMALS);

        depositWrite({
          address: escrowAddress,
          abi: ESCROW_CONTRACT.abi,
          functionName: 'depositUSDC',
          args: [amountInUnits],
          gas: BigInt(150000), // Explicit gas limit to bypass RPC estimation failures
        });
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [isApproveConfirmed, depositAmount, depositStep, depositWrite]);

  // Auto-record after deposit confirms
  useEffect(() => {
    if (isDepositConfirmed && depositHash && depositAmount && depositStep === 'depositing') {
      setDepositStep('recording');
      setTxHash(depositHash);

      recordMutation.mutate({
        amount: parseFloat(depositAmount),
        tokenType: 'USDC',
        txHash: depositHash,
      });
    }
  }, [isDepositConfirmed, depositHash, depositAmount, depositStep, recordMutation]);

  // Mark as complete after recording and refresh on-chain balances immediately
  useEffect(() => {
    if (recordMutation.isSuccess && depositStep === 'recording') {
      setDepositStep('idle');
      setDepositAmount(null);
      // Refresh escrow and wallet USDC balances so UI reflects the new deposit
      refetchEscrow();
      refetchUSDC();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordMutation.isSuccess, depositStep]);

  // Reset state on approve error so user can retry
  useEffect(() => {
    if (approveError && depositStep === 'approving') {
      setDepositStep('idle');
      setDepositAmount(null);
    }
  }, [approveError, depositStep]);

  // Reset state on deposit error so user can retry
  useEffect(() => {
    if (depositError && depositStep === 'depositing') {
      setDepositStep('idle');
      setDepositAmount(null);
    }
  }, [depositError, depositStep]);

  // Reset state on backend record error so user can retry
  useEffect(() => {
    if (recordMutation.isError && depositStep === 'recording') {
      setDepositStep('idle');
      setDepositAmount(null);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordMutation.isError, depositStep]);

  /**
   * Main deposit function
   * Initiates approval transaction, rest is handled by useEffects
   * Resets prior approve/deposit state to prevent race conditions on retry
   */
  const deposit = useCallback(
    async (amount: string) => {
      if (!address) {
        throw new Error('Wallet not connected');
      }

      // Check ETH balance for gas fees
      setEthBalanceError(null);
      if (wallet.isEthBalanceLow) {
        const error = new Error(
          'Insufficient ETH for gas fees. You need at least 0.0004 ETH in your wallet to pay for transaction fees. Please add ETH to your wallet to continue.'
        );
        setEthBalanceError(error.message);
        throw error;
      }

      const amountInUnits = parseUnits(amount, USDC_DECIMALS);

      try {
        // Reset previous state to prevent stale isApproveConfirmed from triggering
        // deposit immediately without waiting for the new approve to confirm
        approveReset();
        depositReset();
        recordMutation.reset();

        // Store amount for later steps
        setDepositAmount(amount);

        // Step 1: Approve USDC (subsequent steps handled by useEffects)
        setDepositStep('approving');
        approveWrite({
          address: usdcAddress,
          abi: USDC_CONTRACT.abi,
          functionName: 'approve',
          args: [escrowAddress, amountInUnits],
          gas: BigInt(100000), // Explicit gas limit to bypass RPC estimation failures
        });
      } catch (error) {
        setDepositStep('idle');
        setDepositAmount(null);
        throw error;
      }
    },
    [address, approveWrite, approveReset, depositReset, recordMutation, wallet.isEthBalanceLow]
  );

  // Enhanced error handling
  const getErrorMessage = (error: any): string | null => {
    if (ethBalanceError) return ethBalanceError;
    if (!error) return null;

    const errorMessage = error.message || error.toString();

    // Check for user rejection (MetaMask cancel)
    if (
      error.code === 4001 ||
      error.name === 'UserRejectedRequestError' ||
      errorMessage.includes('User rejected') ||
      errorMessage.includes('User denied transaction')
    ) {
      return 'Transaction cancelled. Please try again when ready.';
    }

    // Check for common gas-related errors
    if (
      errorMessage.includes('insufficient funds') ||
      errorMessage.includes('INSUFFICIENT_FUNDS') ||
      errorMessage.includes('gas required exceeds allowance')
    ) {
      return 'Insufficient ETH for gas fees. Please add ETH to your wallet to continue.';
    }

    // Check for network errors
    if (errorMessage.includes('network') || errorMessage.includes('Network')) {
      return 'Network error. Please check your connection and try again.';
    }

    // Generic fallback (avoid exposing technical details)
    return 'Transaction failed. Please try again.';
  };

  const finalError = approveError || depositError || recordMutation.error;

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
    error: finalError,
    errorMessage: getErrorMessage(finalError),
    isEthBalanceLow: wallet.isEthBalanceLow,
    depositStep,
    txHash,
    approveHash,
    depositHash,
    // Individual step statuses for debugging
    isApproveConfirmed,
    isDepositConfirmed,
  };
}
