import { useCallback, useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui';
import { Card, ErrorState, LoadingState } from '@/components/ui';
import { useDriverHandoff, HandoffStepper } from '@/components/driver/handoff';
import type { Order } from '@swiftdash/shared';

export default function DriverHandoffScreen() {
  const { dispatchId, orderId } = useLocalSearchParams<{
    dispatchId?: string;
    orderId?: string;
  }>();
  const accessToken = useAuthStore(state => state.accessToken);
  const queryClient = useQueryClient();

  const orderQuery = useQuery({
    queryKey: ['orders', 'detail', orderId ?? ''],
    queryFn: () => api.orders.get(orderId!).then(res => res.data as Order),
    enabled: !!orderId,
  });

  const { transitionAsync, recordEventAsync, isExecuting, error } = useDriverHandoff({
    orderId: orderId ?? '',
    dispatchId: dispatchId ?? '',
  });

  // WebSocket: order.status.changed enables the next handoff action when the
  // merchant marks the order ready_for_pickup (or the order advances otherwise).
  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }
    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    let ws: WebSocket;
    try {
      ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(accessToken)}`);
    } catch {
      return undefined;
    }
    ws.onmessage = event => {
      try {
        const message = JSON.parse(event.data);
        if (message?.type === 'order.status') {
          const payload = message.payload as {
            orderId?: string;
            status?: string;
            previousStatus?: string;
          };
          if (payload.orderId === orderId) {
            void queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
          }
        }
      } catch {
        // Ignore malformed WebSocket messages.
      }
    };
    return () => {
      ws.close();
    };
  }, [accessToken, orderId, queryClient]);

  const order = orderQuery.data;
  const status = order?.status ?? '';
  const isLoading = orderQuery.isLoading;

  const nextAction: 'arrived_at_merchant' | 'out_for_delivery' | 'delivered' | null =
    useMemo(() => {
      if (status === 'ready_for_pickup') {
        return 'arrived_at_merchant';
      }
      if (status === 'picked_up') {
        return 'out_for_delivery';
      }
      if (status === 'out_for_delivery') {
        return 'delivered';
      }
      return null;
    }, [status]);

  const handlePress = useCallback(async () => {
    if (!nextAction || isExecuting) {
      return;
    }
    if (nextAction === 'arrived_at_merchant') {
      try {
        await recordEventAsync('arrived_at_merchant');
      } catch {
        // Error is surfaced inline via `error`.
      }
      return;
    }
    try {
      await transitionAsync(nextAction);
    } catch {
      // Error is surfaced inline via `error`; optimistic update rolled back in
      // the hook (order detail query restored to its previous value).
    }
  }, [nextAction, isExecuting, recordEventAsync, transitionAsync]);

  if (!dispatchId || !orderId) {
    return <ErrorState message="Handoff requires a dispatch and an order." />;
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (orderQuery.isError || !order) {
    return (
      <View style={styles.errorWrapper}>
        <ErrorState
          message="Unable to load order. Tap to retry."
          onRetry={() => void orderQuery.refetch()}
        />
      </View>
    );
  }

  const ACTION_LABEL: Record<string, string> = {
    arrived_at_merchant: 'Arrived at Merchant',
    out_for_delivery: 'Set Out for Delivery',
    delivered: 'Mark Delivered',
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Order Handoff</Text>
      <Text style={styles.orderId}>Order #{order.id.slice(0, 8)}</Text>
      <Text style={styles.meta}>Dispatch #{dispatchId.slice(0, 8)}</Text>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Order status</Text>
        <HandoffStepper status={status} />
      </Card>

      {error && (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {nextAction ? (
        <Button
          title={ACTION_LABEL[nextAction] ?? 'Action'}
          onPress={handlePress}
          disabled={isExecuting}
          variant="primary"
        />
      ) : (
        <Text style={styles.note}>No handoff action available for this order status.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16, gap: 16 },
  errorWrapper: { flex: 1 },
  title: { fontSize: 22, fontWeight: '800', color: '#111', marginBottom: 4 },
  orderId: { fontSize: 15, fontWeight: '600', color: '#007AFF', marginBottom: 2 },
  meta: { fontSize: 14, color: '#666', marginBottom: 16 },
  card: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#FDEDEC',
    borderRadius: 8,
  },
  errorText: { fontSize: 14, color: '#FF3B30', flex: 1, textAlign: 'center' },
  note: { fontSize: 14, color: '#8E8E93', textAlign: 'center', marginHorizontal: 16 },
});
