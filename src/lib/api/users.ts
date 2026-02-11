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
  avatar?: string;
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

export const usersApi = {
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
   * Update user profile (username and/or avatar)
   */
  updateProfile: async (data: UpdateProfileDto): Promise<UserProfile> => {
    const response = await apiClient.put('/users/me', data);
    return response.data;
  },
};
