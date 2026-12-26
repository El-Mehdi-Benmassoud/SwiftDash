import { View, Text, StyleSheet } from 'react-native';
import { ListItem } from '@/components/ui/ListItem';

interface PaymentMethodSectionProps {
  value: string;
  onValueChange: (value: string) => void;
}

const PAYMENT_METHODS = [
  { id: 'pm_card', label: 'Credit/Debit Card', detail: '**** **** **** 1234' },
  { id: 'pm_paypal', label: 'PayPal', detail: 'swiftdash@example.com' },
  { id: 'pm_apple', label: 'Apple Pay', detail: 'Default card on file' },
];

export function PaymentMethodSection({ value, onValueChange }: PaymentMethodSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Payment method</Text>
      {PAYMENT_METHODS.map(method => (
        <ListItem
          key={method.id}
          title={method.label}
          subtitle={method.detail}
          onPress={() => onValueChange(method.id)}
          rightElement={value === method.id ? <Text style={styles.selected}>Selected</Text> : null}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginHorizontal: 16, marginBottom: 16 },
  label: { fontSize: 16, fontWeight: '600', color: '#111', marginBottom: 8 },
  selected: { color: '#007AFF', fontWeight: '600', fontSize: 12 },
});
