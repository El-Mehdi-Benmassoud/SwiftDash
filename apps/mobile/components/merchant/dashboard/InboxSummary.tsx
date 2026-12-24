import { Text, View, StyleSheet } from 'react-native';
import { Badge, Card } from '@/components/ui';

type Status =
  | 'created'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

const STATUS_LABEL: Record<Status, string> = {
  created: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  ready_for_pickup: 'Ready for Pickup',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

interface InboxSummaryProps {
  total: number;
  counts: Record<string, number>;
  statuses: readonly Status[];
}

export function InboxSummary({ total, counts, statuses }: InboxSummaryProps) {
  return (
    <Card style={styles.card}>
      <Text style={styles.sectionTitle}>Order Inbox</Text>
      <View testID="inbox-count-total" style={styles.row}>
        <Text style={styles.label}>Total orders</Text>
        <Text style={styles.count}>{total}</Text>
      </View>
      {statuses.map(status => (
        <View key={status} testID={`inbox-count-${status}`} style={styles.row}>
          <Text style={styles.label}>{STATUS_LABEL[status]}</Text>
          <Badge variant="info" text={String(counts[status] ?? 0)} />
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: '#111' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  label: { fontSize: 15, color: '#333' },
  count: { fontSize: 15, fontWeight: '600', color: '#111' },
});
