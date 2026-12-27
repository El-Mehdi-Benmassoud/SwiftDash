import { Text, StyleSheet, SafeAreaView } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth';
import { queryKeys } from '@/lib/api/hooks';
import { usePendingOffers } from '@/components/driver/offers/usePendingOffers';
import { useRespondOffer } from '@/components/driver/offers/useRespondOffer';
import { useOffersStream } from '@/components/driver/offers/useOffersStream';
import { OffersList } from '@/components/driver/offers/OffersList';
import { useOffersStore } from '@/components/driver/offers/offersStore';

/**
 * Driver offer screen.
 *
 * - Lists pending offers via GET /dispatch/offers (driverId, status=offered)
 * - Pushes new offers in real time via WS dispatch.offer.created
 *   (channel offers:driver:{driverId}) with a 60s countdown TTL
 * - Accept/reject via POST /dispatch/offers/{id}/respond
 * - Enforces max_concurrent_offers=1 (no double-accept)
 * - WS dispatch.offer.responded/expired dismisses stale cards
 */
export default function DriverOffersScreen() {
  const driverId = useAuthStore(state => state.user?.id) ?? '';

  const queryClient = useQueryClient();

  const { data: offers = [], isLoading, error, refetch } = usePendingOffers(driverId);
  const { respondingOfferId, error: storeError, clearError } = useOffersStore();
  const respond = useRespondOffer();

  // Real-time offer stream: push new offers, drop expired/responded ones.
  useOffersStream({
    driverId,
    onOfferCreated: offer => {
      queryClient.setQueryData(
        queryKeys.dispatch.offers({ driverId, status: 'offered' }),
        (old: unknown[] = []) =>
          (old as { id: string }[]).some(o => o.id === offer.id) ? old : [...old, offer]
      );
    },
    onOfferExpired: offerId => {
      queryClient.setQueryData(
        queryKeys.dispatch.offers({ driverId, status: 'offered' }),
        (old: unknown[] = []) => (old as { id: string }[]).filter(o => o.id !== offerId)
      );
    },
    onOfferResponded: offerId => {
      queryClient.setQueryData(
        queryKeys.dispatch.offers({ driverId, status: 'offered' }),
        (old: unknown[] = []) => (old as { id: string }[]).filter(o => o.id !== offerId)
      );
    },
  });

  const handleExpire = (offerId: string) => {
    queryClient.setQueryData(
      queryKeys.dispatch.offers({ driverId, status: 'offered' }),
      (old: unknown[] = []) => (old as { id: string }[]).filter(o => o.id !== offerId)
    );
  };

  const handleRespond = (offerId: string, response: 'accept' | 'reject') => {
    respond.mutate({ offerId, response });
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Delivery Offers</Text>
      <OffersList
        offers={offers}
        isLoading={isLoading}
        error={error || storeError ? String(error || storeError) : null}
        onRespond={handleRespond}
        onExpire={handleExpire}
        respondingOfferId={respondingOfferId}
        onRetry={() => {
          clearError();
          refetch();
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  title: { fontSize: 20, fontWeight: '700', color: '#111', marginHorizontal: 16, marginTop: 8 },
});
