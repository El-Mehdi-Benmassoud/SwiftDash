import { Text, View, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface CartSummaryProps {
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  itemCount: number;
  checkoutBlocked: boolean;
  outOfStockCount: number;
  onTipChange: (tip: number) => void;
  onCheckout: () => void;
  checkoutDisabled: boolean;
}

export function CartSummary({
  subtotal,
  deliveryFee,
  tax,
  tip,
  total,
  itemCount,
  checkoutBlocked,
  outOfStockCount,
  onTipChange,
  onCheckout,
  checkoutDisabled,
}: CartSummaryProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Subtotal</Text>
        <Text style={styles.value}>${subtotal.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Delivery fee</Text>
        <Text style={styles.value}>${deliveryFee.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Tax</Text>
        <Text style={styles.value}>${tax.toFixed(2)}</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Tip</Text>
        <Input
          placeholder="0.00"
          value={tip.toFixed(2)}
          onChangeText={text => {
            const val = parseFloat(text);
            if (!isNaN(val)) onTipChange(val);
          }}
          style={styles.tipInput}
        />
      </View>
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
      </View>
      {itemCount > 0 && <Text style={styles.itemCount}>{itemCount} items</Text>}
      {checkoutBlocked && outOfStockCount > 0 && (
        <Text style={styles.blockedText}>
          {outOfStockCount} item(s) out of stock — resolve before checkout
        </Text>
      )}
      <Button
        title="Checkout"
        variant="primary"
        onPress={onCheckout}
        disabled={checkoutDisabled}
        style={styles.checkoutButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, borderTopWidth: 1, borderTopColor: '#E5E5EA', backgroundColor: '#fff' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  label: { fontSize: 14, color: '#666' },
  value: { fontSize: 14, color: '#111' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    marginTop: 8,
  },
  totalLabel: { fontSize: 16, fontWeight: '700', color: '#111' },
  totalValue: { fontSize: 18, fontWeight: '700', color: '#007AFF' },
  itemCount: { fontSize: 14, color: '#8E8E93', marginTop: 8 },
  blockedText: { fontSize: 14, color: '#FF3B30', marginTop: 8 },
  tipInput: {
    width: 60,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 14,
    color: '#111',
    textAlign: 'right',
  },
  checkoutButton: { marginTop: 16, paddingVertical: 14 },
});
