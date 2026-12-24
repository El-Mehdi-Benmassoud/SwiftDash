import { Text, View, StyleSheet } from 'react-native';
import { Badge, Button, Card } from '@/components/ui';
import { Restaurant } from '@swiftdash/shared';

interface RestaurantCardProps {
  restaurant: Restaurant | null;
  isOnline: boolean;
  isToggling: boolean;
  onToggle: () => void;
}

export function RestaurantCard({
  restaurant,
  isOnline,
  isToggling,
  onToggle,
}: RestaurantCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{restaurant?.name ?? 'Restaurant'}</Text>
        <Badge
          text={isOnline ? 'Online' : 'Offline'}
          variant={isOnline ? 'success' : 'danger'}
        />
      </View>
      {restaurant && (
        <View style={styles.metaRow}>
          <Text style={styles.meta}>
            {restaurant.cuisine} • ${restaurant.deliveryFee.toFixed(2)} delivery
          </Text>
        </View>
      )}
      <Button
        title={isOnline ? 'Go Offline' : 'Go Online'}
        onPress={onToggle}
        disabled={isToggling}
        variant={isOnline ? 'outline' : 'secondary'}
        style={styles.toggleButton}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: '#111' },
  metaRow: { marginTop: 4 },
  meta: { fontSize: 14, color: '#8E8E93' },
  toggleButton: { marginTop: 16, alignSelf: 'center' },
});
