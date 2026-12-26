import { View, Text, StyleSheet } from 'react-native';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

interface PromoCodeSectionProps {
  value: string;
  onChangeText: (text: string) => void;
  onApply: () => void;
  discount: number;
  valid: boolean | null;
  applying: boolean;
}

export function PromoCodeSection({
  value,
  onChangeText,
  onApply,
  discount,
  valid,
  applying,
}: PromoCodeSectionProps) {
  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Input
          placeholder="Promo code"
          value={value}
          onChangeText={onChangeText}
          autoCapitalize="characters"
          style={styles.input}
        />
        <Button
          title="Apply"
          onPress={onApply}
          disabled={applying || !value.trim()}
          variant="outline"
          style={styles.applyButton}
        />
      </View>
      {valid === true && (
        <View style={styles.applied}>
          <Badge text="Promo applied" variant="success" />
          <Text style={styles.discount}>- ${discount.toFixed(2)}</Text>
        </View>
      )}
      {valid === false && <Text style={styles.invalid}>Invalid promo code</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginHorizontal: 16, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1 },
  applyButton: { paddingVertical: 10, paddingHorizontal: 12 },
  applied: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  discount: { fontSize: 14, fontWeight: '700', color: '#34C759' },
  invalid: { fontSize: 14, color: '#FF3B30', marginTop: 6 },
});
