import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/lib/api/settings';

/**
 * Hook to fetch entry fee preset options
 * Cached with React Query for optimal performance
 */
export function useEntryFeePresets() {
  return useQuery<number[]>({
    queryKey: ['entryFeePresets'],
    queryFn: () => settingsApi.getEntryFeePresets(),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes (formerly cacheTime)
    refetchOnWindowFocus: false,
    retry: 3,
  });
}
