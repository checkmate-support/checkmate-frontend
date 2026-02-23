import { useQuery } from '@tanstack/react-query';
import { usersApi, LeaderboardResponse } from '@/lib/api/users';

/**
 * useLeaderboard Hook
 * Fetches leaderboard data (top players sorted by win rate)
 */
export function useLeaderboard() {
  return useQuery<LeaderboardResponse>({
    queryKey: ['leaderboard'],
    queryFn: () => usersApi.getLeaderboard(),
    staleTime: 5 * 60 * 1000, // 5 minutes cache
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });
}
