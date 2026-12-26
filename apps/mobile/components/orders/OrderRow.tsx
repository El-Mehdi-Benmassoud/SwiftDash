import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { Order } from '@swiftdash/shared';

interface OrderRowProps {
  order: Order;
  onCancel: (orderId: string) => void;
  cancellingId: string | null;
}

const CANCELLABLE_STATUSES = ['created', 'confirmed', 'preparing'];

function statusVariant(status: string): 'success' | 'warning' | 'danger' | 'info' {
  switch (status) {
    case 'created':
    case 'confirmed':
    case 'preparing':
      return 'warning';
    case 'ready_for_pickup':
    case 'picked_up':
    case 'out_for_delivery':
      return 'info';
    case 'delivered':
    case 'completed':
      return 'success';
    case 'cancelled':
    case 'payment_failed':
    default:
      return 'danger';
  }
}

export function OrderRow({ order, onCancel, cancellingId }: OrderRowProps) {
  const canCancel = CANCELLABLE_STATUSES.includes(order.status);
  const isCancelling = cancellingId === order.id;
  const isCancelled = order.status === 'cancelled';
  const refundDue = isCancelled && order.paymentStatus === 'paid';

  return (
    <Card style={styles.card}>
      <View style={styles.wrapper}>
        <View style={styles.details}>
          <Text style={styles.orderId}>Order #{order.id.slice(0, 8)}</Text>
          <Text style={styles.total}>${order.total.toFixed(2)}</Text>
          <Text style={styles.items}>
            {order.items.length} item{order.items.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <Badge
          text={order.status}
          variant={statusVariant(order.status)}
          style={styles.statusBadge}
        />

        <View style={styles.actions}>
          {refundDue && <Badge text="Refund issued" variant="success" style={styles.refundBadge} />}
          {canCancel && !isCancelled && !isCancelling ? (
            <Button
              title="Cancel"
              variant="outline"
              onPress={() => onCancel(order.id)}
              style={styles.cancelButton}
            />
          ) : null}
          {isCancelling && <ActivityIndicator size="small" style={styles.spinner} />}
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginVertical: 6 },
  wrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  details: { flex: 1 },
  orderId: { fontSize: 15, fontWeight: '700', color: '#111' },
  total: { fontSize: 15, fontWeight: '600', color: '#007AFF' },
  items: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
  statusBadge: { alignSelf: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cancelButton: { paddingVertical: 6, paddingHorizontal: 10 },
  refundBadge: { marginRight: 6 },
  spinner: {},
});
