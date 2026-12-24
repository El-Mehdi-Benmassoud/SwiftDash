import { Text, View, StyleSheet } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { CartItem } from '@swiftdash/shared';

interface CartItemProps {
  item: CartItem;
  isOutOfStock: boolean;
  onQuantityChange: (itemId: string, quantity: number) => void;
  onNotesChange: (itemId: string, notes: string) => void;
  onRemove: (itemId: string) => void;
}

export function CartItem({
  item,
  isOutOfStock,
  onQuantityChange,
  onNotesChange,
  onRemove,
}: CartItemProps) {
  return (
    <View style={styles.container}>
      <View style={styles.itemRow}>
        <View style={styles.itemInfo}>
          <Text style={styles.itemName}>{item.menuItemId}</Text>
          {isOutOfStock && <Badge text="Out of Stock" variant="warning" />}
        </View>
        <View style={styles.controls}>
          <Button
            title="-"
            variant="outline"
            onPress={() => {
              const newQty = Math.max(1, item.quantity - 1);
              onQuantityChange(item.id, newQty);
            }}
            style={styles.qtyButton}
          />
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <Button
            title="+"
            variant="outline"
            onPress={() => onQuantityChange(item.id, item.quantity + 1)}
            style={styles.qtyButton}
          />
        </View>
      </View>
      <View style={styles.notesRow}>
        <Input
          placeholder="Add notes"
          value={item.notes ?? ''}
          onChangeText={text => onNotesChange(item.id, text)}
          style={styles.notesInput}
        />
        <Button
          title="Remove"
          variant="outline"
          onPress={() => onRemove(item.id)}
          style={styles.removeButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemInfo: { flex: 1, gap: 4 },
  itemName: { fontSize: 16, color: '#111' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyButton: { paddingHorizontal: 12, paddingVertical: 6 },
  qtyText: { fontSize: 16, fontWeight: '600', color: '#111', minWidth: 24, textAlign: 'center' },
  notesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  notesInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    fontSize: 14,
    color: '#111',
  },
  removeButton: { paddingHorizontal: 12, paddingVertical: 6 },
});
