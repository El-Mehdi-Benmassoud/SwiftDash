import { View, Text, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';

interface RetryPaymentUIProps {
  orderId: string | null;
  reason: string | null;
  onRetry: () => void;
  onDismiss: () => void;
}

export function RetryPaymentUI({ orderId, reason, onRetry, onDismiss }: RetryPaymentUIProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment failed</Text>
      <Text style={styles.message}>{reason || 'Unable to process payment.'}</Text>
      {orderId && <Text style={styles.orderId}>Order {orderId}</Text>}
      <Button title="Retry Payment" onPress={onRetry} variant="primary" style={styles.button} />
      <Button title="Dismiss" onPress={onDismiss} variant="outline" style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    marginHorizontal: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#FF3B30',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 16,
  },
  orderId: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 20 },
  button: { width: '100%', marginBottom: 12, paddingVertical: 14 },
});
