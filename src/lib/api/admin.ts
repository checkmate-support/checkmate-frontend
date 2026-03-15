import { apiClient } from './client';

const api = apiClient;

export interface User {
  id: string;
  username: string;
  email: string;
  walletAddress?: string | null;
  eloRating: number;
  wins: number;
  losses: number;
  draws: number;
  banned: boolean;
  verified: boolean;
  role: 'USER' | 'ADMIN';
  freeGamesRemaining: number;
  inviteCodeUsed?: string | null;
  createdAt: string;
}

export interface Game {
  id: string;
  type: 'PVP' | 'COMPUTER';
  whitePlayer: {
    username: string;
    eloRating: number;
  } | null;
  blackPlayer: {
    username: string;
    eloRating: number;
  } | null;
  result: 'WHITE_WIN' | 'BLACK_WIN' | 'DRAW' | 'STALEMATE' | null;
  entryFee: string;
  prize: string;
  platformFee: string;
  freeGamesWinnerExemption: boolean;
  mode: 'FREE' | 'PAID';
  timeControl: string;
  createdAt: string;
  endedAt: string | null;
  status: 'WAITING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  deleted: boolean;
  deletedAt: string | null;
  deletedBy: string | null;
  deletedReason: string | null;
  deletedByUser?: {
    username: string;
  } | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface UsersResponse {
  users: User[];
  pagination: Pagination;
}

export interface GamesResponse {
  games: Game[];
  currentNetwork: 'base' | 'base-sepolia';
  pagination: Pagination;
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  verifiedUsers: number;
}

export interface GameStats {
  totalGames: number;
  paidGames: number;
  freeGames: number;
  whiteWins: number;
  blackWins: number;
  draws: number;
  completedGames: number;
  totalRevenue: string;
}

export interface InviteCodeStats {
  totalCodes: number;
  activeCodes: number;
  totalUses: number;
  totalFreeGamesGranted: number;
}

export interface OverviewStats {
  users: UserStats;
  games: GameStats;
  inviteCodes: InviteCodeStats;
}

export interface RevenueStats {
  daily: Array<{
    date: string;
    revenue: string;
  }>;
  total: {
    platformFee: string;
    totalVolume: string;
  };
}

export interface Activity {
  type: 'user' | 'game' | 'code';
  message: string;
  time: string;
}

export interface QueryUsersParams {
  search?: string;
  role?: 'ALL' | 'USER' | 'ADMIN';
  status?: 'ALL' | 'ACTIVE' | 'BANNED';
  page?: number;
  limit?: number;
}

export interface QueryGamesParams {
  search?: string;
  mode?: 'FREE' | 'PAID';
  result?: 'WHITE_WIN' | 'BLACK_WIN' | 'DRAW' | 'STALEMATE';
  status?: 'ALL' | 'COMPLETED' | 'IN_PROGRESS' | 'CANCELLED';
  page?: number;
  limit?: number;
  includeDeleted?: boolean;
}

export interface SoftDeleteGameRequest {
  reason?: string;
}

export interface SoftDeleteGameResponse {
  success: boolean;
  message: string;
}

export const adminApi = {
  // User Management
  async getUsers(params: QueryUsersParams = {}): Promise<UsersResponse> {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  async getUserStats(): Promise<UserStats> {
    const response = await api.get('/admin/users/stats');
    return response.data;
  },

  async banUser(userId: string): Promise<{ message: string; user: User }> {
    const response = await api.patch(`/admin/users/${userId}/ban`);
    return response.data;
  },

  async unbanUser(userId: string): Promise<{ message: string; user: User }> {
    const response = await api.patch(`/admin/users/${userId}/unban`);
    return response.data;
  },

  // Game Management
  async getGames(params: QueryGamesParams = {}): Promise<GamesResponse> {
    const response = await api.get('/admin/games', { params });
    return response.data;
  },

  async getGameStats(): Promise<GameStats> {
    const response = await api.get('/admin/games/stats');
    return response.data;
  },

  // Platform Statistics
  async getOverviewStats(): Promise<OverviewStats> {
    const response = await api.get('/admin/stats/overview');
    return response.data;
  },

  async getRevenueStats(): Promise<RevenueStats> {
    const response = await api.get('/admin/stats/revenue');
    return response.data;
  },

  async getRecentActivity(limit?: number): Promise<Activity[]> {
    const response = await api.get('/admin/stats/activity', {
      params: { limit },
    });
    return response.data;
  },

  // Blockchain Management
  async getBlockchainStats(): Promise<{
    success: boolean;
    data: {
      collectedFees: string;
      contractBalance: string;
    };
  }> {
    const response = await api.get('/admin/blockchain/stats');
    return response.data;
  },

  async withdrawPlatformFees(): Promise<{
    success: boolean;
    data: {
      txHash: string;
      amount: string;
      gasCost: string;
    };
    message: string;
  }> {
    const response = await api.post('/admin/blockchain/withdraw-fees');
    return response.data;
  },

  async syncEscrowBalances(): Promise<{
    success: boolean;
    data: {
      updated: number;
      skipped: number;
      errors: number;
      details: Array<{
        userId: string;
        username: string;
        oldBalance: string;
        newBalance: string;
      }>;
    };
    message: string;
  }> {
    const response = await api.post('/admin/blockchain/sync-balances');
    return response.data;
  },

  async getTopEscrowUsers(limit: number = 10): Promise<{
    success: boolean;
    data: Array<{
      rank: number;
      id: string;
      username: string;
      walletAddress: string;
      escrowBalance: string;
      joinedAt: string;
    }>;
  }> {
    const response = await api.get('/admin/blockchain/top-users', {
      params: { limit },
    });
    return response.data;
  },

  // Game Soft Delete
  async softDeleteGame(
    gameId: string,
    data?: SoftDeleteGameRequest
  ): Promise<SoftDeleteGameResponse> {
    const response = await api.delete(`/admin/games/${gameId}`, {
      data,
    });
    return response.data;
  },

  async restoreGame(gameId: string): Promise<SoftDeleteGameResponse> {
    const response = await api.patch(`/admin/games/${gameId}/restore`);
    return response.data;
  },
};
