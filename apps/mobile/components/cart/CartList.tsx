import { FlatList, View, StyleSheet } from 'react-native';
import { EmptyState } from '@/components/ui/EmptyState';
import { CartItem } from './CartItem';
import type { CartItem as CartItemType } from '@swiftdash/shared';

interface CartListProps {
  items: CartItemType[];
  outOfStockItemIds: string[];
  onQuantityChange: (itemId: string, quantity: number) => void;
  onNotesChange: (itemId: string, notes: string) => void;
  onRemove: (itemId: string) => void;
}

export function CartList({
  items,
  outOfStockItemIds,
  onQuantityChange,
  onNotesChange,
  onRemove,
}: CartListProps) {
  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState message="Your cart is empty" />
      </View>
    );
  }

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <CartItem
          item={item}
          isOutOfStock={outOfStockItemIds.includes(item.menuItemId)}
          onQuantityChange={onQuantityChange}
          onNotesChange={onNotesChange}
          onRemove={onRemove}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
