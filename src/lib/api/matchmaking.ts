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

export interface JoinQueueResponse {
  message: string;
  alreadyInQueue: boolean;
  entryFee: number;
  timeControl: string;
}

export interface MatchFoundEvent {
  sessionId?: string; // New session-based flow
  gameId?: string; // Legacy direct game flow
  opponent: {
    id: string;
    username: string;
  };
}

export interface MatchmakingTimeoutEvent {
  reason: string;
  entryFee: number;
  timeControl: string;
  retriesAttempted: number;
}

export const matchmakingApi = {
  /**
   * Join the matchmaking queue
   */
  async joinQueue(data: JoinQueueDto): Promise<JoinQueueResponse> {
    const response = await apiClient.post('/matchmaking/join', data);
    return response.data;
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
