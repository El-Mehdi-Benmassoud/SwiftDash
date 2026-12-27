import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuthStore } from '@/store/auth';
import { useDriverEarnings } from '@/components/driver/earnings';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { EarningsSummary } from '@/components/driver/earnings';

export default function DriverEarningsScreen() {
  const user = useAuthStore(state => state.user);
  const driverId = user?.id ?? '';

  const { data: earnings, isLoading, error, refetch } = useDriverEarnings(driverId);

  if (isLoading && !earnings) {
    return <LoadingState />;
  }

  if (error && !earnings) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState message="Failed to load earnings. Please try again." onRetry={refetch} />
      </View>
    );
  }

  if (!earnings) {
    return <LoadingState />;
  }

  const hasTrips = earnings.daily.length > 0 || earnings.weekly.length > 0;

  if (!hasTrips) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState message="No trips yet. Complete deliveries to start earning." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.title}>Earnings</Text>
      <Card style={styles.card}>
        <EarningsSummary earnings={earnings} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16 },
  card: { marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 12 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
