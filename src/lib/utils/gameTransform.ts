import { GameState } from '@/lib/api/game';

export interface DashboardGame {
  id: string;
  opponent: string;
  result: 'WIN' | 'LOSS' | 'DRAW';
  date: Date;
  entryFee: number;
  prize?: number;
  freeGamesWinnerExemption?: boolean;
}

/**
 * Transform game-centric GameState data to user-centric dashboard format
 */
export function transformGameHistory(
  games: GameState[],
  currentUserId: string
): DashboardGame[] {
  return games.map((game) => {
    const isWhite = game.whitePlayer?.id === currentUserId;
    const isBlack = game.blackPlayer?.id === currentUserId;

    let opponent: string;
    let result: 'WIN' | 'LOSS' | 'DRAW';

    // Determine opponent
    if (game.type === 'COMPUTER') {
      opponent = `AI (${game.aiDifficulty || 1200})`;
    } else if (isWhite) {
      opponent = game.blackPlayer?.username || 'Unknown';
    } else {
      opponent = game.whitePlayer?.username || 'Unknown';
    }

    // Determine user-centric result
    if (game.result === 'DRAW' || game.result === 'STALEMATE') {
      result = 'DRAW';
    } else if (game.result === 'WHITE_WIN') {
      result = isWhite ? 'WIN' : 'LOSS';
    } else if (game.result === 'BLACK_WIN') {
      result = isBlack ? 'WIN' : 'LOSS';
    } else {
      // Handle TIMEOUT, RESIGNATION, ABANDONMENT
      result = 'LOSS'; // Default to loss for edge cases
    }

    return {
      id: game.id,
      opponent,
      result,
      date: game.endedAt ? new Date(game.endedAt) : new Date(game.startedAt || Date.now()),
      entryFee: game.entryFee || 0,
      prize: result === 'WIN' ? game.prize : undefined,
      freeGamesWinnerExemption: game.freeGamesWinnerExemption,
    };
  });
}
