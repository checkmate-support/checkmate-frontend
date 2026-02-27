import { apiClient } from './client';

export interface CreateGameDto {
  type: 'PVP' | 'COMPUTER';
  mode: 'FREE' | 'PAID';
  timeControl: string; // "3+0", "5+0", "10+0", "30+0"
  entryFee?: number;
  aiDifficulty?: number; // 1200, 1600, 2000, 2400
  opponentId?: string;
}

export interface GameState {
  id: string;
  whitePlayer: Player | null;
  blackPlayer: Player | null;
  type: string;
  mode: string;
  timeControl: string;
  status: string;
  result?: string;
  fen: string;
  pgn?: string;
  moves: any[];
  whiteTime?: number;
  blackTime?: number;
  currentTurn: 'white' | 'black';
  aiDifficulty?: number;
  entryFee?: number;
  prize?: number;
  freeGamesWinnerExemption?: boolean;
  startedAt?: Date;
  endedAt?: Date;
}

export interface Player {
  id: string;
  username: string;
  avatar?: string;
  eloRating: number;
}

export interface GameHistoryResponse {
  games: GameState[];
  total: number;
  page: number;
  pages: number;
}

export const gameApi = {
  /**
   * Create a new game
   */
  async createGame(data: CreateGameDto): Promise<GameState> {
    const response = await apiClient.post('/games', data);
    return response.data;
  },

  /**
   * Get game by ID
   */
  async getGame(gameId: string): Promise<GameState> {
    const response = await apiClient.get(`/games/${gameId}`);
    return response.data;
  },

  /**
   * Start a game
   */
  async startGame(gameId: string): Promise<GameState> {
    const response = await apiClient.post(`/games/${gameId}/start`);
    return response.data;
  },

  /**
   * Get user's active games
   */
  async getUserActiveGames(): Promise<GameState[]> {
    const response = await apiClient.get('/games/user/active');
    return response.data;
  },

  /**
   * Get user's game history
   */
  async getUserGameHistory(page: number = 1, limit: number = 5): Promise<GameHistoryResponse> {
    const response = await apiClient.get('/games/user/history', {
      params: { page, limit },
    });
    return response.data;
  },
};
