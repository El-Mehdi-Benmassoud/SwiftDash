import { Text, View, StyleSheet } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Restaurant } from '@swiftdash/shared';

interface RestaurantCardProps {
  restaurant: Restaurant;
  _onPress: () => void;
}

export function RestaurantCard({ restaurant, _onPress }: RestaurantCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.content}>
        <View style={styles.details}>
          <Text style={styles.name}>{restaurant.name}</Text>
          <Badge
            text={restaurant.isOnline ? 'Online' : 'Closed'}
            variant={restaurant.isOnline ? 'success' : 'danger'}
          />
          <Text style={styles.meta}>
            {restaurant.cuisine} • ${restaurant.deliveryFee.toFixed(2)} delivery
          </Text>
          <Text style={styles.prep}>{restaurant.avgPrepMin} min prep</Text>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  content: { padding: 12 },
  details: { gap: 4 },
  name: { fontSize: 18, fontWeight: '700', color: '#111' },
  meta: { fontSize: 14, color: '#8E8E93' },
  prep: { fontSize: 14, color: '#007AFF' },
});
