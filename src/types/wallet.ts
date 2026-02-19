/**
 * Wallet & Transaction Types
 * Type definitions for blockchain wallet operations
 */

/**
 * Token types supported by the platform
 */
export type TokenType = 'ETH' | 'USDC';

/**
 * Transaction types
 */
export type TransactionType = 'DEPOSIT' | 'WITHDRAW' | 'GAME_ENTRY' | 'PRIZE_WIN';

/**
 * Transaction status
 */
export type TransactionStatus = 'PENDING' | 'CONFIRMED' | 'FAILED';

/**
 * User wallet balance
 */
export interface WalletBalance {
  userId: string;
  ethBalance: string; // In wei as string for precision
  usdcBalance: string; // In USDC smallest units (6 decimals)
  ethBalanceFormatted: string; // Human-readable (e.g., "1.5 ETH")
  usdcBalanceFormatted: string; // Human-readable (e.g., "100.50 USDC")
}

/**
 * Blockchain transaction record
 */
export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  token: TokenType;
  amount: string; // In smallest units (wei/USDC units)
  amountFormatted: string; // Human-readable
  txHash: string | null; // Blockchain transaction hash
  status: TransactionStatus;
  createdAt: string; // ISO date string
  confirmedAt: string | null; // ISO date string
  metadata?: {
    gameId?: string;
    opponentId?: string;
    platformFee?: string;
  };
}

/**
 * Deposit request payload
 */
export interface DepositRequest {
  amount: number; // Amount in token units (not wei) - must be number for backend validation
  tokenType: TokenType;
  txHash: string; // Blockchain transaction hash
}

/**
 * Withdraw request payload
 */
export interface WithdrawRequest {
  amount: string; // Amount in token units (not wei)
  token: TokenType;
  walletAddress: string; // User's wallet address
}

/**
 * Backend API Response for balance
 */
export interface GetBalanceResponse {
  success: boolean;
  data: WalletBalance;
}

/**
 * Backend API Response for transactions
 */
export interface GetTransactionsResponse {
  success: boolean;
  data: Transaction[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
  };
}

/**
 * Backend API Response for deposit/withdraw
 */
export interface TransactionResponse {
  success: boolean;
  data: Transaction;
  message?: string;
}
