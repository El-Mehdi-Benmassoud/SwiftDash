import { useEffect, useCallback, useRef, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Badge, Button } from '@/components/ui';
import { Card, ErrorState, LoadingState } from '@/components/ui';
import { DispatchMap } from '@/components/driver/navigation';
import { useGpsPublish } from '@/components/driver/navigation/useGpsPublish';

interface DispatchDetail {
  orderId: string;
  dispatchId: string;
  driverUserId: string;
  status: string;
  pickupAddress: string;
  dropoffAddress: string;
  restaurantName: string;
  merchantLatitude: number;
  merchantLongitude: number;
  customerLatitude: number;
  customerLongitude: number;
  driverLatitude: number | null;
  driverLongitude: number | null;
  updatedAt: string;
}

export default function DriverNavigationScreen() {
  const { dispatchId, orderId } = useLocalSearchParams<{
    dispatchId?: string;
    orderId?: string;
  }>();
  const accessToken = useAuthStore(state => state.accessToken);
  const driverId = useAuthStore(state => state.user?.id ?? '');

  const {
    data: dispatch,
    isLoading,
    error,
    refetch,
  } = useQuery<DispatchDetail>({
    queryKey: ['dispatch', 'tracking', orderId ?? ''],
    queryFn: () => api.dispatch.getTracking(orderId!).then(res => res.data as DispatchDetail),
    enabled: !!orderId,
    refetchInterval: 5000,
  });

  const gps = useGpsPublish(driverId) as ReturnType<typeof useGpsPublish> & {
    __setAccessToken: (t: string | null) => void;
  };
  const { isPublishing, lastError, lastPublishedAt, publishNow, start, stop } = gps;

  useEffect(() => {
    gps.__setAccessToken(accessToken ?? null);
  }, [accessToken, gps]);

  // Start/stop the WS connection on mount/unmount.
  useEffect(() => {
    start();
    return () => stop();
  }, [start, stop]);

  const [gpsWatchActive, setGpsWatchActive] = useState(false);
  const watchRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startGpsWatch = useCallback(() => {
    if (watchRef.current !== null) return;
    watchRef.current = setInterval(() => {
      const lat = dispatch?.driverLatitude ?? 37.7749 + (Math.random() - 0.5) * 0.01;
      const lng = dispatch?.driverLongitude ?? -122.4194 + (Math.random() - 0.5) * 0.01;
      void publishNow(lat, lng);
    }, 4000);
    setGpsWatchActive(true);
  }, [dispatch, publishNow]);

  const stopGpsWatch = useCallback(() => {
    if (watchRef.current !== null) {
      clearInterval(watchRef.current);
      watchRef.current = null;
    }
    setGpsWatchActive(false);
  }, []);

  // Start/stop GPS watch based on dispatch status.
  const dispatchOutForDelivery = useMemo(
    () => driverId && !!dispatch && dispatch.status === 'out_for_delivery',
    [driverId, dispatch]
  );

  useEffect(() => {
    if (dispatchOutForDelivery) {
      startGpsWatch();
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      stopGpsWatch();
    }
    return () => stopGpsWatch();
  }, [dispatchOutForDelivery, startGpsWatch, stopGpsWatch]);

  const handleToggleGps = useCallback(() => {
    if (watchRef.current !== null) {
      stopGpsWatch();
    } else {
      startGpsWatch();
    }
  }, [startGpsWatch, stopGpsWatch]);

  if (isLoading) {
    return <LoadingState />;
  }
  if (error) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState message="Failed to load dispatch. Please try again." onRetry={refetch} />
      </View>
    );
  }
  if (!dispatch || !dispatchId) {
    return <ErrorState message="Dispatch not found" />;
  }

  const driverLocation =
    dispatch.driverLatitude != null && dispatch.driverLongitude != null
      ? {
          coordinate: {
            latitude: dispatch.driverLatitude,
            longitude: dispatch.driverLongitude,
          },
        }
      : null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Driver Navigation</Text>
        <Badge
          text={`Dispatch #${dispatch.dispatchId.slice(0, 8)}`}
          variant="info"
          style={styles.badge}
        />
      </View>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Pickup</Text>
        <Text style={styles.address}>{dispatch.restaurantName}</Text>
        <Text style={styles.address}>{dispatch.pickupAddress}</Text>

        <Text style={styles.sectionTitle}>Dropoff</Text>
        <Text style={styles.address}>{dispatch.dropoffAddress}</Text>
      </Card>

      <DispatchMap
        merchant={{
          name: dispatch.restaurantName,
          coordinate: {
            latitude: dispatch.merchantLatitude,
            longitude: dispatch.merchantLongitude,
          },
        }}
        customer={{
          coordinate: {
            latitude: dispatch.customerLatitude,
            longitude: dispatch.customerLongitude,
          },
        }}
        driver={driverLocation}
        showRoute={dispatch.status === 'out_for_delivery' || dispatch.status === 'delivered'}
      />

      <View style={styles.controls}>
        <Button
          title={gpsWatchActive ? 'Stop GPS' : 'Start GPS'}
          onPress={handleToggleGps}
          disabled={dispatch.status !== 'out_for_delivery'}
          variant={gpsWatchActive ? 'outline' : 'primary'}
        />
        {lastError && (
          <View style={styles.errorBanner}>
            <Text style={styles.errorText}>{lastError}</Text>
          </View>
        )}
        {lastPublishedAt && (
          <Text style={styles.lastPublished}>
            Last published: {new Date(lastPublishedAt).toLocaleTimeString()}
          </Text>
        )}
      </View>

      {gpsWatchActive && !isPublishing && (
        <Text style={styles.hint}>Publishing location every 4s…</Text>
      )}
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
  title: { fontSize: 18, fontWeight: '700', color: '#111' },
  badge: { alignSelf: 'center' },
  card: {
    margin: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: { fontSize: 13, color: '#8E8E93', marginBottom: 4 },
  address: { fontSize: 15, color: '#111', marginBottom: 8 },
  controls: {
    padding: 16,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  errorBanner: {
    flex: 1,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  errorText: { fontSize: 12, color: '#B3261E', flex: 1 },
  lastPublished: { fontSize: 12, color: '#8E8E93' },
  hint: { paddingHorizontal: 16, fontSize: 12, color: '#8E8E93' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
