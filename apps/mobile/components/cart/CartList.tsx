import { FlatList, StyleSheet, View } from 'react-native'
import type { CartItem } from '@swiftdash/shared'
import { EmptyState } from '@/components/ui/EmptyState'
import { CartItem as CartItemComponent } from './CartItem'

export interface CartListProps {
  items: CartItem[]
  outOfStockItemIds: string[]
  onQuantityChange: (itemId: string, quantity: number) => void
  onNotesChange: (itemId: string, notes: string) => void
  onRemove: (itemId: string) => void
  renderEmpty?: () => React.ReactNode
}

export const CartList = ({
  items,
  outOfStockItemIds,
  onQuantityChange,
  onNotesChange,
  onRemove,
  renderEmpty,
}: CartListProps) => {
  if (items.length === 0) {
    return (
      <View style={styles.emptyWrapper}>
        {renderEmpty ? renderEmpty() : <EmptyState message="Your cart is empty" />}
      </View>
    )
  }

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      renderItem={({ item }) => (
        <CartItemComponent
          item={item}
          isOutOfStock={outOfStockItemIds.includes(item.menuItemId)}
          onQuantityChange={quantity => onQuantityChange(item.id, quantity)}
          onNotesChange={notes => onNotesChange(item.id, notes)}
          onRemove={() => onRemove(item.id)}
        />
      )}
      contentContainerStyle={styles.listContent}
    />
  )
}

const styles = StyleSheet.create({
  emptyWrapper: { flex: 1, padding: 24 },
  listContent: { paddingBottom: 90 },
})
