import { StyleSheet, FlatList } from 'react-native';
import { useOffersStore } from './offersStore';
import { LoadingState, ErrorState, EmptyState, Card } from '@/components/ui';
import { OfferCard } from './OfferCard';
import type { DriverOffer } from './types';

interface OffersListProps {
  offers: DriverOffer[];
  isLoading: boolean;
  error: string | null;
  onRespond: (offerId: string, response: 'accept' | 'reject') => void;
  onExpire: (offerId: string) => void;
  respondingOfferId: string | null;
  onRetry: () => void;
}

export function OffersList({
  offers,
  isLoading,
  error,
  onRespond,
  onExpire,
  respondingOfferId,
  onRetry,
}: OffersListProps) {
  const { error: storeError } = useOffersStore();

  const hasError = !!error || !!storeError;
  const message = error || storeError || 'Failed to load offers';

  if (isLoading) {
    return <LoadingState />;
  }

  if (hasError && offers.length === 0) {
    return <ErrorState message={message} onRetry={onRetry} retryText="Retry" />;
  }

  if (offers.length === 0 && !isLoading) {
    return (
      <Card style={styles.emptyCard}>
        <EmptyState message="No active offers" />
      </Card>
    );
  }

  return (
    <FlatList
      data={offers}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <OfferCard
          offer={item}
          onRespond={onRespond}
          onExpire={onExpire}
          respondingOfferId={respondingOfferId}
        />
      )}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={
        <Card style={styles.emptyCard}>
          <EmptyState message="No active offers" />
        </Card>
      }
    />
  );
}

const styles = StyleSheet.create({
  listContent: { paddingVertical: 8 },
  emptyCard: { marginHorizontal: 16, marginVertical: 24 },
});
