import { StyleSheet, Text, View } from 'react-native'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'

export interface CartSummaryProps {
  subtotal: number
  deliveryFee: number
  tax: number
  tip: number
  total: number
  itemCount: number
  checkoutBlocked: boolean
  outOfStockCount: number
  onTipChange: (tip: number) => void
  onCheckout: () => void
  checkoutDisabled: boolean
}

export const CartSummary = ({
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
}: CartSummaryProps) => {
  return (
    <View style={styles.container}>
      {checkoutBlocked && outOfStockCount > 0 && (
        <View style={styles.blockedBanner}>
          <Badge text="Checkout blocked" variant="danger" />
          <Text style={styles.blockedText}>
            {outOfStockCount} item(s) in your cart are out of stock. Resolve before checkout.
          </Text>
        </View>
      )}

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
        <Text style={styles.value}>${tip.toFixed(2)}</Text>
      </View>
      <Input
        placeholder="Tip amount"
        value={tip.toFixed(2)}
        onChangeText={text => {
          const parsed = parseFloat(text)
          if (!Number.isNaN(parsed)) onTipChange(parsed)
        }}
        keyboardType="numeric"
        style={styles.tipInput}
      />
      <View style={styles.row}>
        <Text style={styles.label}>Total</Text>
        <Text style={styles.total}>${total.toFixed(2)}</Text>
      </View>
      <View style={styles.itemCount}>
        {itemCount} item{itemCount !== 1 ? 's' : ''}
      </View>
      <Button
        title="Checkout"
        variant="primary"
        onPress={onCheckout}
        disabled={checkoutDisabled || checkoutBlocked}
        style={styles.checkoutButton}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  blockedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ffecec',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ffc7ce',
  },
  blockedText: { fontSize: 13, color: '#b30000', marginLeft: 6 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
  },
  label: { fontSize: 14, color: '#666' },
  value: { fontSize: 14, color: '#111' },
  total: { fontSize: 18, fontWeight: '700', color: '#007AFF' },
  tipInput: {
    marginVertical: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 8,
    fontSize: 14,
    width: 120,
    alignSelf: 'flex-start',
  },
  itemCount: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
  checkoutButton: { marginTop: 12 },
})
