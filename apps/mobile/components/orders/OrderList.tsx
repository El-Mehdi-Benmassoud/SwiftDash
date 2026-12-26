import { FlatList, StyleSheet } from 'react-native';
import { OrderRow } from './OrderRow';
import type { Order } from '@swiftdash/shared';

interface OrderListProps {
  orders: Order[];
  onCancel: (orderId: string) => void;
  cancellingId: string | null;
}

export function OrderList({ orders, onCancel, cancellingId }: OrderListProps) {
  return (
    <FlatList
      testID="orders-list"
      data={orders}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <OrderRow order={item} onCancel={onCancel} cancellingId={cancellingId} />
      )}
      contentContainerStyle={styles.contentContainer}
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: { padding: 16 },
});
