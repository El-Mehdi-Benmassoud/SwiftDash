import { View, Text, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export interface PodSuccessProps {
  orderId: string;
  proofOfDelivery: 'pin_verified' | 'photo_verified';
  earningsCredit: number;
  onDone: () => void;
}

export function PodSuccess({ orderId, proofOfDelivery, earningsCredit, onDone }: PodSuccessProps) {
  const isPhoto = proofOfDelivery === 'photo_verified';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Delivered</Text>
      <View style={styles.badge}>
        <Badge variant="success" text={isPhoto ? 'Photo verified' : 'PIN verified'} />
      </View>
      <Text style={styles.orderId}>Order {orderId}</Text>
      <Text style={styles.label}>Earnings credit</Text>
      <Text style={styles.earnings}>+${earningsCredit.toFixed(2)}</Text>
      <Button title="Done — Go to Earnings" onPress={onDone} variant="primary" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#111', marginBottom: 8 },
  badge: { marginBottom: 16 },
  orderId: { fontSize: 15, color: '#8E8E93', marginBottom: 20 },
  label: { fontSize: 14, color: '#666', marginBottom: 6 },
  earnings: { fontSize: 32, fontWeight: '700', color: '#34C759', marginBottom: 24 },
});
