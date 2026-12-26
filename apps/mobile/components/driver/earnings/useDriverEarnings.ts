import { useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api/client';
import { useWebSocket } from '@/hooks/useWebSocket';

export interface DriverEarnings {
  driverUserId: string;
  totalPaid: number;
  daily: Array<{ date: string; trips: number; earned: number }>;
  weekly: Array<{ week: string; trips: number; earned: number }>;
}

const EARNINGS_QUERY_KEY = ['driver', 'earnings'];

/**
 * Fetches a driver's earnings (total paid + daily/weekly breakdown) via
 * GET /drivers/{id}/earnings and refreshes them when a WebSocket
 * `order.status.changed` event with status `delivered` arrives.
 */
export function useDriverEarnings(driverId: string) {
  const queryClient = useQueryClient();

  const query = useQuery<DriverEarnings>({
    queryKey: [...EARNINGS_QUERY_KEY, driverId],
    queryFn: async () => {
      const response = await apiClient.get<DriverEarnings>(`/drivers/${driverId}/earnings`);
      return response.data;
    },
    enabled: !!driverId,
    staleTime: 0,
  });

  // WS order.status.changed (delivered) refreshes earnings.
  useWebSocket({
    onOrderStatusUpdate: update => {
      if (update.status === 'delivered') {
        void queryClient.invalidateQueries({ queryKey: [...EARNINGS_QUERY_KEY, driverId] });
      }
    },
  });

  const refetch = () => {
    void queryClient.invalidateQueries({ queryKey: [...EARNINGS_QUERY_KEY, driverId] });
  };

  return {
    ...query,
    earnings: query.data,
    refetch,
  };
}
