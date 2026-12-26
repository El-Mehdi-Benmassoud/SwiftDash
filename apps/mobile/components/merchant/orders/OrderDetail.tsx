import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useOrder } from '@/lib/api/hooks';
import { Card, ErrorState, LoadingState } from '@/components/ui';
import { useAuthStore } from '@/store/auth';
import { useMerchantOrderWebSocket } from './useMerchantOrderWebSocket';
import { StatusStepper } from './StatusStepper';
import { OrderActions } from './OrderActions';
import { OutOfStockBanner } from './OutOfStockBanner';
import type { OutOfStockItem } from './useMerchantOrderWebSocket';
import { Order } from '@swiftdash/shared';

interface MerchantOrder extends Order {
  customerUserId?: string;
  restaurantId?: string;
  driverUserId?: string | null;
  deliveryAddress?: string;
  etaMin?: number;
  updatedAt?: string;
}

interface OrderDetailProps {
  orderId: string;
}

export function OrderDetail({ orderId }: OrderDetailProps) {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore(state => state.accessToken);

  const orderQuery = useOrder(orderId);

  const [outOfStockItem, setOutOfStockItem] = useState<OutOfStockItem | null>(null);

  useMerchantOrderWebSocket({
    accessToken,
    onOrderStatusChanged: update => {
      if (update.orderId === orderId) {
        void queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
      }
    },
    onOutOfStockItem: update => {
      setOutOfStockItem(update);
    },
  });

  const order = orderQuery.data as MerchantOrder | undefined;

  if (orderQuery.isLoading) {
    return <LoadingState />;
  }

  if (orderQuery.isError || !order) {
    return (
      <View style={styles.errorWrapper}>
        <ErrorState
          message="Unable to load order details. Tap to retry."
          onRetry={() => void orderQuery.refetch()}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Order #{order.id.slice(0, 8)}</Text>
      <Text style={styles.meta}>Customer: {order.customerUserId ?? '—'}</Text>
      <Text style={styles.meta}>
        Restaurant: {order.restaurantId ?? '—'} • Payment: {order.paymentStatus}
      </Text>

      <OutOfStockBanner item={outOfStockItem} restaurantId={order.restaurantId ?? ''} />

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Order status</Text>
        <StatusStepper status={order.status} />
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Items ({order.items.length})</Text>
        {order.items.map(item => (
          <View key={item.id} style={styles.itemRow}>
            <Text style={styles.itemName}>{item.menuItemId}</Text>
            <Text style={styles.itemQty}>{item.quantity}x</Text>
            <Text style={styles.itemPrice}>${item.unitPrice.toFixed(2)}</Text>
          </View>
        ))}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Dispatch</Text>
        <Text style={styles.dispatchLine}>Delivery address: {order.deliveryAddress ?? '—'}</Text>
        {order.etaMin != null && <Text style={styles.dispatchLine}>ETA: {order.etaMin} min</Text>}
        <Text style={styles.dispatchLine}>Driver: {order.driverUserId ?? '—'}</Text>
      </Card>

      <OrderActions orderId={orderId} status={order.status} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16 },
  title: { fontSize: 22, fontWeight: '800', color: '#111', marginBottom: 6 },
  meta: { fontSize: 14, color: '#666', marginBottom: 10 },
  card: { marginBottom: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 8 },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemName: { fontSize: 14, color: '#111' },
  itemQty: { fontSize: 14, color: '#666' },
  itemPrice: { fontSize: 14, fontWeight: '600', color: '#111' },
  dispatchLine: { fontSize: 14, color: '#555', marginBottom: 4 },
  errorBanner: { marginTop: 8 },
  errorText: { color: '#FF3B30', fontSize: 13, textAlign: 'center' },
  errorWrapper: { flex: 1 },
});
