import apiClient from './client';

export interface JoinWaitlistDto {
  email: string;
  referralCode?: string;
}

export interface WaitlistResponse {
  id: string;
  email: string;
  referralCode?: string;
  createdAt: string;
}

export const waitlistApi = {
  join: async (data: JoinWaitlistDto): Promise<WaitlistResponse> => {
    const response = await apiClient.post('/waitlist', data);
    return response.data;
  },

  checkEmail: async (email: string): Promise<{ exists: boolean }> => {
    const response = await apiClient.get(`/waitlist/check?email=${encodeURIComponent(email)}`);
    return response.data;
  },

  getCount: async (): Promise<{ count: number }> => {
    const response = await apiClient.get('/waitlist/count');
    return response.data;
  },
};
