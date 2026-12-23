import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@swiftdash/shared/api-client';

// Type definitions
export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  driverId: string | null;
  status: string;
  items: Array<{
    menuItemId: string;
    menuItemName: string;
    quantity: number;
    price: number;
    notes: string;
  }>;
  deliveryAddress: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListResponse {
  content: Order[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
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

const ORDER_QUERY_KEY = 'orders';

export function useOrders(params?: { status?: string; page?: number; size?: number }) {
  return useQuery({
    queryKey: [ORDER_QUERY_KEY, 'list', params],
    queryFn: () => api.orders.list(params).then(res => res.data as OrderListResponse),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: [ORDER_QUERY_KEY, 'detail', id],
    queryFn: () => api.orders.get(id).then(res => res.data as Order),
    enabled: !!id,
  });
}

export function useOrderTracking(orderId: string) {
  return useQuery({
    queryKey: [ORDER_QUERY_KEY, 'tracking', orderId],
    queryFn: () => api.orders.getStatus(orderId).then(res => res.data as TrackingInfo),
    enabled: !!orderId,
    refetchInterval: 5000, // Poll every 5 seconds for live tracking
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { cancelledBy: string; cancellationReason?: string };
    }) => api.orders.cancel(id, data).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [ORDER_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ORDER_QUERY_KEY, 'detail', id] });
    },
  });
}

export function useRateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { orderRating: number; driverRating: number; comment?: string };
    }) => api.orders.rate(id, data).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [ORDER_QUERY_KEY, 'detail', id] });
    },
  });
}

export function useSubmitPOD() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { pin?: string; photoUrl?: string } }) =>
      api.orders.submitPOD(id, data).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [ORDER_QUERY_KEY, 'detail', id] });
      queryClient.invalidateQueries({ queryKey: [ORDER_QUERY_KEY, 'tracking', id] });
    },
  });
}
