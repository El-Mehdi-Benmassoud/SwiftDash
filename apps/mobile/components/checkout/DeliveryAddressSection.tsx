import { Text, StyleSheet } from 'react-native';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

interface DeliveryAddressSectionProps {
  value: string;
  onChangeText: (text: string) => void;
  label?: string;
}

export function DeliveryAddressSection({
  value,
  onChangeText,
  label = 'Delivery address',
}: DeliveryAddressSectionProps) {
  return (
    <Card style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Input
        placeholder="e.g. 123 Main St, Apt 4"
        value={value}
        onChangeText={onChangeText}
        autoCapitalize="words"
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { margin: 16 },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111',
    marginBottom: 8,
    marginHorizontal: 16,
  },
});
