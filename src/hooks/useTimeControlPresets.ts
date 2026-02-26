import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/lib/api/settings';

/**
 * Hook to fetch time control preset options
 * Cached with React Query for optimal performance
 */
export function useTimeControlPresets() {
  return useQuery<number[]>({
    queryKey: ['timeControlPresets'],
    queryFn: () => settingsApi.getTimeControlPresets(),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 3,
  });
}
