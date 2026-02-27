import { useQuery } from '@tanstack/react-query';
import { settingsApi } from '@/lib/api/settings';

/**
 * Hook to fetch entry fee preset options
 * Cached with React Query for optimal performance
 * Short stale time for responsiveness to admin setting changes
 */
export function useEntryFeePresets() {
  return useQuery<number[]>({
    queryKey: ['entryFeePresets'],
    queryFn: () => settingsApi.getEntryFeePresets(),
    staleTime: 30 * 1000, // 30 seconds (responsive to admin updates)
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes (formerly cacheTime)
    refetchOnWindowFocus: false,
    retry: 3,
  });
}
