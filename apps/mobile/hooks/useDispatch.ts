import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@swiftdash/shared/api-client';

// Type definitions
export interface DispatchOffer {
  id: string;
  orderId: string;
  driverId: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface TrackingInfo {
  orderId: string;
  driverId: string | null;
  driverLatitude: number | null;
  driverLongitude: number | null;
  status: string;
  estimatedDeliveryTime: string | null;
  updatedAt: string;
}

export interface DriverLocation {
  latitude: number;
  longitude: number;
  accuracyM?: number;
  heading?: number;
  speedMps?: number;
}

const DISPATCH_QUERY_KEY = 'dispatch';

export function useDispatchOffers(params?: {
  orderId?: string;
  driverId?: string;
  status?: string;
  page?: number;
  size?: number;
}) {
  return useQuery({
    queryKey: [DISPATCH_QUERY_KEY, 'offers', params],
    queryFn: () => api.dispatch.listOffers(params).then(res => res.data as DispatchOffer[]),
  });
}

export function useDispatchOffer(offerId: string) {
  return useQuery({
    queryKey: [DISPATCH_QUERY_KEY, 'offer', offerId],
    queryFn: () => api.dispatch.getOffer(offerId).then(res => res.data as DispatchOffer),
    enabled: !!offerId,
  });
}

export function useDispatchTracking(orderId: string) {
  return useQuery({
    queryKey: [DISPATCH_QUERY_KEY, 'tracking', orderId],
    queryFn: () => api.dispatch.getTracking(orderId).then(res => res.data as TrackingInfo),
    enabled: !!orderId,
    refetchInterval: 5000, // Poll every 5 seconds for live tracking
  });
}

export function useAcceptOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (offerId: string) =>
      api.dispatch.respondToOffer(offerId, 'accept').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DISPATCH_QUERY_KEY, 'offers'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useRejectOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (offerId: string) =>
      api.dispatch.respondToOffer(offerId, 'reject').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [DISPATCH_QUERY_KEY, 'offers'] });
    },
  });
}

export function useUpdateDriverLocation() {
  return useMutation({
    mutationFn: (data: DriverLocation) => api.dispatch.updateLocation(data).then(res => res.data),
  });
}

export function useSetDriverAvailability() {
  return useMutation({
    mutationFn: (isOnline: boolean) => api.dispatch.setAvailability(isOnline).then(res => res.data),
  });
}

export function useRecordDispatchEvent() {
  return useMutation({
    mutationFn: ({
      dispatchId,
      data,
    }: {
      dispatchId: string;
      data: { event: 'arrived_at_merchant' | 'picked_up' | 'out_for_delivery'; timestamp?: string };
    }) => api.dispatch.recordEvent(dispatchId, data).then(res => res.data),
  });
}

export function useNearbyDrivers(params: {
  longitude: number;
  latitude: number;
  radiusKm?: number;
  zoneId?: string;
  page?: number;
  size?: number;
}) {
  return useQuery({
    queryKey: [DISPATCH_QUERY_KEY, 'nearby', params],
    queryFn: () => api.dispatch.findNearby(params).then(res => res.data),
    enabled: !!params.longitude && !!params.latitude,
  });
}
