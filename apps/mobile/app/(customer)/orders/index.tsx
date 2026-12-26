import { useAuthStore } from '@swiftdash/shared/store/auth';
import type { CancelRequest, Order, PaginatedOrders } from '@swiftdash/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { OrderList } from '@/components/orders/OrderList';

const PAGE_SIZE = 20;
const CANCELLABLE_STATUSES = ['created', 'confirmed', 'preparing'];
const STATUS_FILTERS: string[] = [
  'all',
  'created',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'out_for_delivery',
  'delivered',
  'completed',
  'cancelled',
  'payment_failed',
];
const FILTER_LABELS: Record<string, string> = {
  all: 'All',
  created: 'Created',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  picked_up: 'Picked Up',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  completed: 'Completed',
  cancelled: 'Cancelled',
  payment_failed: 'Payment Failed',
};

export default function OrdersScreen() {
  const accessToken = useAuthStore(state => state.accessToken);
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(0);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [refundBanner, setRefundBanner] = useState<{ orderId: string; amount: number } | null>(
    null
  );
  const wsRef = useRef<WebSocket | null>(null);

  const {
    data: ordersPage,
    isLoading,
    error,
    refetch,
  } = useQuery<PaginatedOrders>({
    queryKey: ['orders', 'list', statusFilter, page],
    queryFn: async () => {
      const res = await api.orders.list({
        status: statusFilter === 'all' ? undefined : statusFilter,
        page,
        size: PAGE_SIZE,
      });
      return res.data as PaginatedOrders;
    },
    staleTime: 0,
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CancelRequest }) => api.orders.cancel(id, data),
    onSuccess: (res, { id }) => {
      setCancellingId(null);
      queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
      const cancelledOrder = res.data as Order;
      if (cancelledOrder.paymentStatus === 'paid') {
        setRefundBanner({ orderId: id, amount: cancelledOrder.total });
      }
    },
    onError: (error: unknown) => {
      setCancellingId(null);
      const isConflict =
        error &&
        typeof error === 'object' &&
        'response' in error &&
        (error as any).response?.status === 409;
      Alert.alert(
        'Cancel failed',
        isConflict
          ? ((error as any).response?.data?.message ?? 'Unable to cancel this order.')
          : 'Unable to cancel this order. Please try again.'
      );
    },
  });

  const handleCancel = useCallback(
    (id: string) => {
      const order = ordersPage?.content.find(o => o.id === id);
      if (!order) {
        return;
      }
      if (!CANCELLABLE_STATUSES.includes(order.status)) {
        Alert.alert(
          'Cannot cancel',
          'Orders can only be cancelled when they are created, confirmed, or preparing.'
        );
        return;
      }
      setCancellingId(id);
      cancelMutation.mutate({
        id,
        data: {
          cancelledBy: 'customer',
          cancellationReason: 'Customer requested cancellation',
        } as CancelRequest,
      });
    },
    [ordersPage, cancelMutation]
  );

  // WebSocket: order.cancelled refreshes the history row and shows a refund banner.
  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }
    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    const ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(accessToken)}`);
    wsRef.current = ws;

    ws.onmessage = event => {
      try {
        const message = JSON.parse(event.data);
        if (message?.eventType === 'order.cancelled') {
          const orderId: string = message.orderId;
          const status: string = message.status;
          const refundAmount: number | null = message.refundAmount ?? null;

          queryClient.setQueryData<PaginatedOrders | undefined>(
            ['orders', 'list', statusFilter, page],
            old =>
              old
                ? {
                    ...old,
                    content: old.content.map(o =>
                      o.id === orderId ? { ...o, status: status as Order['status'] } : o
                    ),
                  }
                : undefined
          );
          queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
          if (refundAmount != null && refundAmount > 0) {
            setRefundBanner({ orderId, amount: refundAmount });
          }
        }
      } catch {
        // Ignore malformed WebSocket messages.
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
    };

    return () => {
      ws.close();
    };
  }, [accessToken, statusFilter, page, queryClient]);

  const orders = ordersPage?.content ?? [];
  const hasNext = ordersPage ? (page + 1) * PAGE_SIZE < ordersPage.total : false;
  const hasPrev = page > 0;

  if (isLoading && orders.length === 0) {
    return <LoadingState />;
  }

  if (error && orders.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState message="Failed to load orders. Please try again." onRetry={refetch} />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState message="No orders yet" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {refundBanner && (
        <View style={styles.refundBanner}>
          <Text style={styles.refundBannerText}>
            Refund issued for order #{refundBanner.orderId.slice(0, 8)} — $
            {refundBanner.amount.toFixed(2)}
          </Text>
          <Button
            title="Dismiss"
            variant="outline"
            onPress={() => setRefundBanner(null)}
            style={styles.dismissButton}
          />
        </View>
      )}
      <Text style={styles.title}>Order History</Text>
      <View style={styles.filterContainer}>
        {STATUS_FILTERS.map(filter => (
          <TouchableOpacity
            key={filter}
            style={[styles.filterChip, statusFilter === filter && styles.filterChipActive]}
            onPress={() => {
              setStatusFilter(filter);
              setPage(0);
            }}
          >
            <Text style={[styles.filterText, statusFilter === filter && styles.filterTextActive]}>
              {FILTER_LABELS[filter] ?? filter}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <OrderList orders={orders} onCancel={handleCancel} cancellingId={cancellingId} />
      <View style={styles.pagination}>
        <Button
          title="Prev"
          variant="outline"
          disabled={!hasPrev}
          onPress={() => setPage(p => Math.max(0, p - 1))}
        />
        <Text style={styles.pageText}>Page {page + 1}</Text>
        <Button
          title="Next"
          variant="outline"
          disabled={!hasNext}
          onPress={() => setPage(p => p + 1)}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 12 },
  filterContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#fff',
  },
  filterChipActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  filterText: { fontSize: 13, color: '#007AFF' },
  filterTextActive: { color: '#fff' },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  pageText: { fontSize: 14, color: '#111' },
  refundBanner: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  refundBannerText: { fontSize: 14, color: '#8E4400', flex: 1 },
  dismissButton: { paddingVertical: 4, paddingHorizontal: 8 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
