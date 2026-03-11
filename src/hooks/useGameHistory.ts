import { useQuery } from '@tanstack/react-query';
import { gameApi } from '@/lib/api/game';

export function useGameHistory(page: number = 1, limit: number = 5, enabled: boolean = true) {
  return useQuery({
    queryKey: ['gameHistory', page, limit],
    queryFn: () => gameApi.getUserGameHistory(page, limit),
    staleTime: 30000, // 30 seconds
    gcTime: 300000,   // 5 minutes
    retry: 2,
    enabled,
  });
}
