import { apiClient } from './client';

export interface WaitlistUser {
  id: string;
  email: string;
  referralCode: string | null;
  notifiedAt: string | null;
  createdAt: string;
}

export interface WaitlistStats {
  total: number;
  notified: number;
  unnotified: number;
}

export interface WaitlistUsersResponse {
  users: WaitlistUser[];
  stats: WaitlistStats;
}

export interface SendWaitlistEmailsDto {
  userIds: string[];
  sendToAll?: boolean;
}

export interface SendWaitlistEmailsResponse {
  message: string;
  sent: number;
  failed: number;
  details: Array<{
    email: string;
    status: 'sent' | 'failed';
    error?: string;
  }>;
}

export const notificationsApi = {
  /**
   * Get all waitlist users with notification status (ADMIN only)
   */
  async getWaitlistUsers(): Promise<WaitlistUsersResponse> {
    const response = await apiClient.get<WaitlistUsersResponse>(
      '/admin/notifications/waitlist-users',
    );
    return response.data;
  },

  /**
   * Send launch emails to selected or all unnotified users (ADMIN only)
   */
  async sendWaitlistEmails(
    data: SendWaitlistEmailsDto,
  ): Promise<SendWaitlistEmailsResponse> {
    const response = await apiClient.post<SendWaitlistEmailsResponse>(
      '/admin/notifications/send-waitlist-emails',
      data,
    );
    return response.data;
  },
};
