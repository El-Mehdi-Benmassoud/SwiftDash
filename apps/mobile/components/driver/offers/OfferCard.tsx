import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useEffect, useRef } from 'react';
import { Button, Badge } from '@/components/ui';
import { useOffersStore } from './offersStore';
import { useCountdown } from './useCountdown';
import type { DriverOffer } from './types';

interface OfferCardProps {
  offer: DriverOffer;
  onRespond: (offerId: string, response: 'accept' | 'reject') => void;
  onExpire: (offerId: string) => void;
  respondingOfferId: string | null;
}

export function OfferCard({ offer, onRespond, onExpire, respondingOfferId }: OfferCardProps) {
  const { canAccept } = useOffersStore();
  const seconds = useCountdown(offer.expiresAt);
  const expired = seconds <= 0;
  const isResponding = respondingOfferId === offer.id;
  const expiredHandledRef = useRef(false);

  useEffect(() => {
    if (!expired) {
      expiredHandledRef.current = false;
      return;
    }
    if (!expiredHandledRef.current) {
      onExpire(offer.id);
      expiredHandledRef.current = true;
    }
  }, [expired, offer.id, onExpire]);

  const acceptDisabled = isResponding || expired || !canAccept();
  const rejectDisabled = isResponding || expired;

  return (
    <Pressable testID={`offer-card-${offer.id}`} style={styles.cardWrapper}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.restaurant}>{offer.restaurantName || 'Restaurant'}</Text>
          <Badge text="offered" variant="info" />
        </View>

        <View style={styles.divider} />

        <View style={styles.row}>
          <View style={styles.labelValue}>
            <Text style={styles.label}>Payout</Text>
            <Text style={styles.value}>${offer.payout.toFixed(2)}</Text>
          </View>
          <View style={styles.labelValue}>
            <Text style={styles.label}>ETA</Text>
            <Text style={styles.value}>{offer.etaMin} min</Text>
          </View>
        </View>

        <View style={styles.countdown}>
          <Text style={styles.countdownLabel}>Offer expires in</Text>
          <Text style={[styles.countdownValue, { color: expired ? '#FF3B30' : '#FF9500' }]}>
            {expired ? '0s' : `${seconds}s`}
          </Text>
        </View>

        <View style={styles.actions}>
          <Button
            title="Accept"
            variant="secondary"
            disabled={acceptDisabled}
            onPress={() => onRespond(offer.id, 'accept')}
            style={styles.acceptButton}
          />
          <Button
            title="Reject"
            variant="outline"
            disabled={rejectDisabled}
            onPress={() => onRespond(offer.id, 'reject')}
            style={styles.rejectButton}
          />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardWrapper: { marginHorizontal: 16, marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  restaurant: { fontSize: 17, fontWeight: '700', color: '#111' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  labelValue: { flex: 1 },
  label: { fontSize: 12, color: '#8E8E93', marginBottom: 2 },
  value: { fontSize: 16, fontWeight: '600', color: '#111' },
  countdown: { marginBottom: 12 },
  countdownLabel: { fontSize: 12, color: '#8E8E93', marginBottom: 2 },
  countdownValue: {
    fontSize: 17,
    fontWeight: '700',
  },
  actions: { flexDirection: 'row', gap: 8 },
  acceptButton: { flex: 1 },
  rejectButton: { flex: 1 },
});
