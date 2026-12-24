import { StyleSheet, Text, View, TouchableOpacity } from 'react-native'
import type { CartItem as CartItemModel } from '@swiftdash/shared'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'

export interface CartItemProps {
  item: CartItemModel
  isOutOfStock: boolean
  quantity?: number
  notes?: string
  onQuantityChange: (quantity: number) => void
  onNotesChange: (notes: string) => void
  onRemove: () => void
}

export const CartItem = ({
  item,
  isOutOfStock,
  quantity = item.quantity,
  notes = item.notes ?? '',
  onQuantityChange,
  onNotesChange,
  onRemove,
}: CartItemProps) => {
  const lineTotal = item.unitPrice * quantity


  return (
    <View style={[styles.container, isOutOfStock && styles.outOfStockContainer]}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>Item {item.menuItemId.slice(0, 6)}</Text>
          {isOutOfStock && <Badge text="Out of stock" variant="warning" />}
        </View>
        <Text style={styles.price}>
          ${item.unitPrice.toFixed(2)} x {quantity}
        </Text>
        <View style={styles.quantity}>
          <TouchableOpacity
            style={styles.qtyButton}
            onPress={() => onQuantityChange(Math.max(0, quantity - 1))}
            disabled={quantity <= 0 || isOutOfStock}
          >
            <Text style={styles.qtyButtonText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.qtyValue}>{quantity}</Text>
          <TouchableOpacity
            style={styles.qtyButton}
            onPress={() => onQuantityChange(quantity + 1)}
            disabled={isOutOfStock}
          >
            <Text style={styles.qtyButtonText}>+</Text>
          </TouchableOpacity>
        </View>
        <Input
          placeholder="Notes..."
          value={notes}
          onChangeText={onNotesChange}
          style={styles.notesInput}
          editable={!isOutOfStock}
        />
        <Text style={styles.lineTotal}>Line total: ${lineTotal.toFixed(2)}</Text>
      </View>
      <Button
        title="Remove"
        variant="outline"
        onPress={onRemove}
        disabled={isOutOfStock}
        style={styles.removeButton}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  outOfStockContainer: {
    backgroundColor: '#fff7f0',
    borderBottomColor: '#ffd6a0',
  },
  content: { flex: 1, marginRight: 8 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  name: { fontSize: 16, fontWeight: '600', color: '#111' },
  price: { fontSize: 14, color: '#666', marginBottom: 6 },
  quantity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: '#f2f2f2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonText: { fontSize: 16, fontWeight: 'bold', color: '#111' },
  qtyValue: { fontSize: 16, fontWeight: '600', minWidth: 24, textAlign: 'center' },
  notesInput: { marginBottom: 6, fontSize: 13 },
  lineTotal: { fontSize: 14, fontWeight: '700', color: '#007AFF' },
  removeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderColor: '#007AFF',
  },
})
