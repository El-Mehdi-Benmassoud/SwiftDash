import { Text, StyleSheet } from 'react-native';
import { Card, Badge } from '@/components/ui';
import type { OutOfStockItem } from './useMerchantOrderWebSocket';

interface OutOfStockBannerProps {
  item: OutOfStockItem | null;
  restaurantId: string;
}

export function OutOfStockBanner({ item, restaurantId }: OutOfStockBannerProps) {
  const relevant = item !== null && item.restaurantId === restaurantId;
  if (!relevant) {
    return null;
  }

  return (
    <Card style={styles.card}>
      <Text style={styles.title}>Item availability updated</Text>
      <Text style={styles.message}>
        Menu item {item.menuItemId} is {item.isOutOfStock ? 'out of stock' : 'back in stock'}.
      </Text>
      <Badge
        text={item.isOutOfStock ? 'Out of Stock' : 'Available'}
        variant={item.isOutOfStock ? 'danger' : 'success'}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  title: { fontSize: 15, fontWeight: '700', color: '#111', marginBottom: 4 },
  message: { fontSize: 13, color: '#555', marginBottom: 8 },
});
