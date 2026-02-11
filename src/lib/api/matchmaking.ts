import { apiClient } from './client';

export interface JoinQueueDto {
  entryFee: number;
  timeControl: string;
}

export interface QueueStatusResponse {
  inQueue: boolean;
  position?: number;
  estimatedWaitTime?: number;
}

export interface MatchFoundEvent {
  gameId: string;
  opponent: {
    id: string;
    username: string;
  };
}

export const matchmakingApi = {
  /**
   * Join the matchmaking queue
   */
  async joinQueue(data: JoinQueueDto): Promise<void> {
    await apiClient.post('/matchmaking/join', data);
  },

  /**
   * Leave the matchmaking queue
   */
  async leaveQueue(): Promise<void> {
    await apiClient.delete('/matchmaking/leave');
  },

  /**
   * Get current queue status
   */
  async getStatus(): Promise<QueueStatusResponse> {
    const response = await apiClient.get('/matchmaking/status');
    return response.data;
  },
};
