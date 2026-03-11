import { apiClient } from './client';

export interface InviteCode {
  id: string;
  code: string;
  isActive: boolean;
  usedCount: number;
  usesRemaining: number | null;
  createdAt: string;
  expiresAt: string | null;
  createdByAdminId: string | null;
  totalDeposits?: string;
  totalCommission?: string;
  createdByAdmin?: {
    username: string;
  };
  _count?: {
    usedByUsers: number;
  };
}

export interface CreateInviteCodeDto {
  customCode?: string;
  usesRemaining?: number;
  expiresAt?: string;
}

export interface InviteCodeStats {
  totalCodes: number;
  activeCodes: number;
  inactiveCodes: number;
  totalUses: number;
  totalFreeGamesGranted: number;
}

export const inviteCodeApi = {
  /**
   * Create a new invite code (Admin only)
   */
  createInviteCode: async (data: CreateInviteCodeDto) => {
    const response = await apiClient.post('/invite-codes', data);
    return response.data as InviteCode;
  },

  /**
   * Get all invite codes created by current admin
   */
  getAllInviteCodes: async () => {
    const response = await apiClient.get('/invite-codes');
    return response.data as InviteCode[];
  },

  /**
   * Get invite code statistics
   */
  getStats: async () => {
    const response = await apiClient.get('/invite-codes/stats');
    return response.data as InviteCodeStats;
  },

  /**
   * Deactivate an invite code
   */
  deactivateInviteCode: async (code: string) => {
    const response = await apiClient.patch(`/invite-codes/${code}/deactivate`);
    return response.data as InviteCode;
  },

  /**
   * Reactivate an invite code
   */
  reactivateInviteCode: async (code: string) => {
    const response = await apiClient.patch(`/invite-codes/${code}/reactivate`);
    return response.data as InviteCode;
  },
};

