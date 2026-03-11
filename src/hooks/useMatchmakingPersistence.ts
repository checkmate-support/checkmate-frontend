import { useState, useEffect } from 'react';
import { matchmakingApi } from '@/lib/api/matchmaking';

interface MatchmakingState {
  isSearching: boolean;
  entryFee: number;
  timeControl: string;
  joinedAt: number;
}

interface MatchmakingPersistence {
  shouldReopen: boolean;
  matchmakingParams: {
    entryFee: number;
    timeControl: string;
  } | null;
  isLoading: boolean;
}

const MATCHMAKING_STORAGE_KEY = 'matchmaking';
const MAX_MATCHMAKING_DURATION = 15 * 60 * 1000; // 15 minutes (max timeout)

/**
 * Custom hook to check if user was in matchmaking queue before page reload
 * and determine if matchmaking modal should automatically reopen
 */
export function useMatchmakingPersistence(): MatchmakingPersistence {
  const [shouldReopen, setShouldReopen] = useState(false);
  const [matchmakingParams, setMatchmakingParams] = useState<{
    entryFee: number;
    timeControl: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkMatchmakingState = async () => {
      try {
        // Step 1: Check localStorage for matchmaking state
        const storedState = localStorage.getItem(MATCHMAKING_STORAGE_KEY);

        if (!storedState) {
          setIsLoading(false);
          return;
        }

        const matchmakingState: MatchmakingState = JSON.parse(storedState);

        // Step 2: Validate state is not stale (older than 15 minutes)
        const timeElapsed = Date.now() - matchmakingState.joinedAt;
        if (timeElapsed > MAX_MATCHMAKING_DURATION) {
          console.log('Matchmaking state is stale (>15 minutes), clearing localStorage');
          localStorage.removeItem(MATCHMAKING_STORAGE_KEY);
          setIsLoading(false);
          return;
        }

        // Step 3: Verify with backend that user is still in queue
        const status = await matchmakingApi.getStatus();

        if (status.inQueue) {
          // User is still in queue, modal should reopen
          console.log('User still in matchmaking queue, reopening modal');
          setShouldReopen(true);
          setMatchmakingParams({
            entryFee: matchmakingState.entryFee,
            timeControl: matchmakingState.timeControl,
          });
        } else {
          // User not in queue anymore, clear localStorage
          console.log('User no longer in queue, clearing localStorage');
          localStorage.removeItem(MATCHMAKING_STORAGE_KEY);
        }
      } catch (error) {
        console.error('Error checking matchmaking persistence:', error);
        // Clear localStorage on error to prevent stale state
        localStorage.removeItem(MATCHMAKING_STORAGE_KEY);
      } finally {
        setIsLoading(false);
      }
    };

    checkMatchmakingState();
  }, []);

  return {
    shouldReopen,
    matchmakingParams,
    isLoading,
  };
}
