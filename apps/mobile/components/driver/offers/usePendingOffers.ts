import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { DriverOffer } from './types';

/**
 * Fetch the driver's pending (status=offered) delivery offers via
 * GET /dispatch/offers?driverId=&status=offered.
 *
 * Normalizes the PaginatedOffers envelope (content + total) into a flat
 * DriverOffer[] used by the offer list.
 */
export function usePendingOffers(driverId: string) {
  return useQuery({
    queryKey: ['dispatch', 'offers', { driverId, status: 'offered' }],
    enabled: !!driverId,
    queryFn: async () => {
      const response = await api.dispatch.listOffers({ driverId, status: 'offered' });
      const body = response.data as { content?: DriverOffer[]; total?: number } | DriverOffer[];
      const content = Array.isArray(body) ? body : (body.content ?? []);
      return content.map(offer => ({
        ...offer,
        status: (offer.status ?? 'offered') as DriverOffer['status'],
      }));
    },
  });
}
