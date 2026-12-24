import { Text, View, StyleSheet, TouchableOpacity } from 'react-native';
import { Restaurant } from '@swiftdash/shared';
import { Card, Badge } from '@/components/ui';

export interface RestaurantCardProps {
  restaurant: Restaurant;
  onPress?: (restaurantId: string) => void;
}

/**
 * Reusable restaurant card used across the discovery home screen.
 * Displays name, cuisine, delivery fee, avg prep time (ETA proxy) and an
 * online/offline badge. Pressing the card notifies the parent via onPress.
 */
export function RestaurantCard({ restaurant, onPress }: RestaurantCardProps) {
  const handlePress = () => {
    onPress?.(restaurant.id);
  };

  return (
    <TouchableOpacity style={styles.wrapper} onPress={handlePress} activeOpacity={0.8}>
      <Card style={styles.card}>
        <Text style={styles.name}>{restaurant.name}</Text>
        <Text style={styles.cuisine}>{restaurant.cuisine}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>${restaurant.deliveryFee.toFixed(2)} delivery</Text>
          <Text style={styles.meta}>{restaurant.avgPrepMin} min</Text>
        </View>
        <Badge
          text={restaurant.isOnline ? 'Online' : 'Offline'}
          variant={restaurant.isOnline ? 'success' : 'danger'}
        />
      </Card>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginHorizontal: 12, marginVertical: 6 },
  card: { width: '100%' },
  name: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 2 },
  cuisine: { fontSize: 13, color: '#8E8E93', marginBottom: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  meta: { fontSize: 13, fontWeight: '600', color: '#007AFF' },
});
