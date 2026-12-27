import { useQuery } from '@tanstack/react-query';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '@/lib/api';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { TrackingMap } from '@/components/map';
import { useAuthStore } from '@/store/auth';
import { useTracking } from './useTracking';

type OrderStatus =
  | 'created'
  | 'confirmed'
  | 'preparing'
  | 'ready_for_pickup'
  | 'picked_up'
  | 'out_for_delivery'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'payment_failed';

const FSM_STATUSES: OrderStatus[] = [
  'created',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'picked_up',
  'out_for_delivery',
  'delivered',
  'completed',
];

const STATUS_LABELS: Record<OrderStatus, string> = {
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

interface OrderDetail {
  id: string;
  customerUserId: string;
  restaurantId: string;
  driverUserId: string | null;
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
  etaMin: number | null;
  createdAt: string;
  updatedAt: string;
}

interface TrackingScreenProps {
  orderId: string;
}

const DEFAULT_LATLNG = { latitude: 37.7749, longitude: -122.4194 };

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

export function TrackingScreen({ orderId }: TrackingScreenProps) {
  const accessToken = useAuthStore(state => state.accessToken);

  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery<OrderDetail>({
    queryKey: ['orders', 'detail', orderId],
    queryFn: () => api.orders.get(orderId).then(res => res.data as OrderDetail),
    enabled: !!orderId,
  });

  const driverId = order?.driverUserId ?? null;
  const tracking = useTracking({ orderId, accessToken, driverId });

  const status: string = tracking.status || order?.status || '';
  const etaMin: number | null = tracking.etaMin ?? order?.etaMin ?? null;
  const showRoute =
    status === 'out_for_delivery' || status === 'delivered' || status === 'completed';
  const currentStatus = status as OrderStatus;
  const currentIndex = FSM_STATUSES.indexOf(currentStatus);
  const currentStepIndex = currentIndex >= 0 ? currentIndex : -1;

  if (isLoading) {
    return <LoadingState />;
  }
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState message="Failed to load order. Please try again." onRetry={refetch} />
      </View>
    );
  }
  if (!order) {
    return <EmptyState message="Order not found" />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.orderTitle}>Order #{order.id.slice(0, 8)}</Text>
        <Badge text={status} variant={statusVariant(status)} style={styles.statusBadge} />
      </View>
      <Card style={styles.etaCard}>
        <Text style={styles.etaLabel}>Estimated delivery</Text>
        <Text style={styles.etaValue}>{etaMin == null ? '--' : `${etaMin} min`}</Text>
      </Card>
      <Text style={styles.timelineLabel}>Order status</Text>
      <View style={styles.timeline}>
        {FSM_STATUSES.map(step => {
          const completed = currentStepIndex >= 0 && FSM_STATUSES.indexOf(step) < currentStepIndex;
          const active = currentStepIndex >= 0 && FSM_STATUSES.indexOf(step) === currentStepIndex;
          return (
            <View key={step} style={styles.stepContainer}>
              <View
                style={[
                  styles.stepMarker,
                  completed && styles.stepMarkerCompleted,
                  active && styles.stepMarkerActive,
                ]}
              />
              <Text style={[styles.stepText, active && styles.stepTextActive]}>
                {STATUS_LABELS[step]}
              </Text>
            </View>
          );
        })}
      </View>
      <TrackingMap
        restaurant={{ name: order.restaurantId, coordinate: DEFAULT_LATLNG }}
        customerDropoff={{ coordinate: DEFAULT_LATLNG }}
        driverLocation={
          tracking.driverLocation
            ? {
                latitude: tracking.driverLocation.latitude,
                longitude: tracking.driverLocation.longitude,
              }
            : null
        }
        showRoute={showRoute}
      />
      {tracking.driverStale && (
        <View style={styles.staleBanner}>
          <Text style={styles.staleText}>Driver location is stale - GPS signal lost</Text>
        </View>
      )}
      {tracking.driverOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>Driver went offline - reassignment requested</Text>
          <Button
            title="Reconnect"
            onPress={tracking.reconnect}
            variant="outline"
            style={styles.reconnectButton}
          />
        </View>
      )}
      <View style={styles.connectionRow}>
        <Text style={styles.connectionText}>
          {tracking.isConnected ? 'Live updates' : 'Reconnecting...'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  orderTitle: { fontSize: 18, fontWeight: '700', color: '#111' },
  statusBadge: { alignSelf: 'center' },
  etaCard: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  etaLabel: { fontSize: 13, color: '#8E8E93', marginBottom: 4 },
  etaValue: { fontSize: 20, fontWeight: '700', color: '#007AFF' },
  timelineLabel: { fontSize: 13, color: '#8E8E93', marginHorizontal: 16, marginTop: 12 },
  timeline: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10 },
  stepContainer: { flex: 1, alignItems: 'center' },
  stepMarker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5E5EA',
    marginBottom: 6,
  },
  stepMarkerCompleted: { backgroundColor: '#34C759' },
  stepMarkerActive: { backgroundColor: '#007AFF', borderWidth: 2, borderColor: '#fff' },
  stepText: { fontSize: 11, color: '#8E8E93', textAlign: 'center' },
  stepTextActive: { color: '#007AFF', fontWeight: '700' },
  staleBanner: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  staleText: { fontSize: 13, color: '#8E4400' },
  offlineBanner: {
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 16,
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offlineText: { fontSize: 13, color: '#B3261E', flex: 1 },
  reconnectButton: { marginLeft: 8, paddingVertical: 4, paddingHorizontal: 10 },
  connectionRow: { paddingHorizontal: 16, paddingTop: 8 },
  connectionText: { fontSize: 12, color: '#8E8E93' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
