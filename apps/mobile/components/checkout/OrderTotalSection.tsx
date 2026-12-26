import { View, Text, StyleSheet } from 'react-native';
import { Input } from '@/components/ui/Input';

interface OrderTotalSectionProps {
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  discount: number;
  total: number;
  itemCount: number;
  onTipChange: (tip: number) => void;
}

export function OrderTotalSection({
  subtotal,
  deliveryFee,
  tax,
  tip,
  discount,
  total,
  itemCount,
  onTipChange,
}: OrderTotalSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>
          Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})
        </Text>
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
          keyboardType="numeric"
          style={styles.tipInput}
        />
      </View>
      {discount > 0 && (
        <View style={styles.row}>
          <Text style={styles.label}>Promo discount</Text>
          <Text style={styles.discountValue}>- ${discount.toFixed(2)}</Text>
        </View>
      )}
      <View style={styles.totalRow}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginHorizontal: 16, marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  label: { fontSize: 14, color: '#666' },
  value: { fontSize: 14, color: '#111' },
  discountValue: { fontSize: 14, color: '#34C759' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    marginTop: 8,
  },
  totalLabel: { fontSize: 18, fontWeight: '700', color: '#111' },
  totalValue: { fontSize: 20, fontWeight: '700', color: '#007AFF' },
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
});
