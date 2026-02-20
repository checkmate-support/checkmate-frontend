import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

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
    const response = await axios.post(
      `${API_URL}/invite-codes`,
      data,
      getAuthHeaders()
    );
    return response.data as InviteCode;
  },

  /**
   * Get all invite codes created by current admin
   */
  getAllInviteCodes: async () => {
    const response = await axios.get(
      `${API_URL}/invite-codes`,
      getAuthHeaders()
    );
    return response.data as InviteCode[];
  },

  /**
   * Get invite code statistics
   */
  getStats: async () => {
    const response = await axios.get(
      `${API_URL}/invite-codes/stats`,
      getAuthHeaders()
    );
    return response.data as InviteCodeStats;
  },

  /**
   * Deactivate an invite code
   */
  deactivateInviteCode: async (code: string) => {
    const response = await axios.patch(
      `${API_URL}/invite-codes/${code}/deactivate`,
      {},
      getAuthHeaders()
    );
    return response.data as InviteCode;
  },

  /**
   * Reactivate an invite code
   */
  reactivateInviteCode: async (code: string) => {
    const response = await axios.patch(
      `${API_URL}/invite-codes/${code}/reactivate`,
      {},
      getAuthHeaders()
    );
    return response.data as InviteCode;
  },
};
