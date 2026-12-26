import { FlatList, StyleSheet, View } from 'react-native';
import { EmptyState, LoadingState } from '@/components/ui';
import { OrderListItem } from './OrderListItem';
import { Order } from '@swiftdash/shared';

interface OrderListProps {
  orders: Order[];
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  onPress: (orderId: string) => void;
}

export function OrderList({
  orders,
  isLoading,
  isError,
  onRetry: _onRetry,
  onPress,
}: OrderListProps) {
  if (isLoading) {
    return <LoadingState />;
  }

  if (isError) {
    return (
      <View style={styles.errorWrapper}>
        <EmptyState message="Unable to load orders. Tap to retry." />
      </View>
    );
  }

  if (orders.length === 0) {
    return <EmptyState message="No new orders. Orders appear here when customers place them." />;
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={item => item.id}
      renderItem={({ item }) => <OrderListItem order={item} onPress={onPress} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      contentContainerStyle={styles.contentContainer}
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: { padding: 16 },
  separator: { height: 1, backgroundColor: '#eee', marginVertical: 4 },
  errorWrapper: { flex: 1 },
});
