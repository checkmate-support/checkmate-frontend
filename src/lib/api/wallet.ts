import { apiClient } from './client';
import type {
  WalletBalance,
  Transaction,
  DepositRequest,
  WithdrawRequest,
  GetBalanceResponse,
  GetTransactionsResponse,
  TransactionResponse,
} from '@/types/wallet';

/**
 * Wallet API Endpoints
 * Handles all backend wallet operations
 */
export const walletApi = {
  /**
   * Get user's wallet balance (ETH + USDC)
   */
  getBalance: async (): Promise<WalletBalance> => {
    const response = await apiClient.get<GetBalanceResponse>('/wallet/balance');
    return response.data.data;
  },

  /**
   * Get user's transaction history
   * @param page - Page number (default: 1)
   * @param limit - Items per page (default: 20)
   */
  getTransactions: async (page = 1, limit = 20): Promise<Transaction[]> => {
    const response = await apiClient.get<GetTransactionsResponse>('/wallet/transactions', {
      params: { page, limit },
    });
    return response.data.data;
  },

  /**
   * Record a deposit transaction
   * Called after successful blockchain deposit
   */
  recordDeposit: async (data: DepositRequest): Promise<Transaction> => {
    const response = await apiClient.post<TransactionResponse>('/transactions/deposit/confirm', data);
    return response.data.data;
  },

  /**
   * Record a withdraw transaction
   * Initiates withdrawal process
   */
  recordWithdraw: async (data: WithdrawRequest): Promise<Transaction> => {
    const response = await apiClient.post<TransactionResponse>('/transactions/withdraw', data);
    return response.data.data;
  },

  /**
   * Get single transaction by ID
   */
  getTransaction: async (id: string): Promise<Transaction> => {
    const response = await apiClient.get<TransactionResponse>(`/wallet/transactions/${id}`);
    return response.data.data;
  },

  /**
   * Connect wallet to account - verifies signature and saves wallet address
   */
  connectWallet: async (data: {
    walletAddress: string;
    message: string;
    signature: string;
  }): Promise<{ success: boolean; walletAddress: string }> => {
    const response = await apiClient.post('/wallet/connect', data);
    return response.data.data;
  },

  /**
   * Check if wallet is connected in backend
   */
  getWalletConnected: async (): Promise<{ connected: boolean; walletAddress: string | null }> => {
    const response = await apiClient.get('/wallet/connected');
    return response.data.data;
  },
};
