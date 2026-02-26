import { apiClient } from './client';

export interface UserStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  eloRating: number;
  currentStreak: number;
  longestStreak: number;
}

export interface UpdateProfileDto {
  username?: string;
  email?: string;
  avatar?: string;
}

export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  avatar?: string | null;
  walletAddress?: string | null;
  eloRating: number;
  balance: string;
  ethBalance: string;
  usdcBalance: string;
  wins: number;
  losses: number;
  draws: number;
  verified: boolean;
  createdAt: string;
}

export interface LeaderboardPlayer {
  rank: number;
  id: string;
  username: string;
  wins: number;
  totalGames: number;
  winRate: number;
}

export interface LeaderboardResponse {
  players: LeaderboardPlayer[];
  totalPlayers: number;
}

export const usersApi = {
  /**
   * Get leaderboard (top players by win rate)
   */
  getLeaderboard: async (): Promise<LeaderboardResponse> => {
    const response = await apiClient.get('/users/leaderboard');
    return response.data;
  },

  /**
   * Get current user profile
   */
  getProfile: async (): Promise<UserProfile> => {
    const response = await apiClient.get('/users/me');
    return response.data;
  },

  /**
   * Get user statistics
   */
  getStats: async (): Promise<UserStats> => {
    const response = await apiClient.get('/users/me/stats');
    return response.data;
  },

  /**
   * Update user profile (username, email and/or avatar)
   */
  updateProfile: async (data: UpdateProfileDto): Promise<UserProfile> => {
    const response = await apiClient.put('/users/me', data);
    return response.data;
  },

  /**
   * Change user password
   */
  changePassword: async (data: ChangePasswordDto): Promise<{ message: string }> => {
    const response = await apiClient.put('/users/me/password', data);
    return response.data;
  },
};
