import { View, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/Button';
import { ActivityIndicator } from 'react-native';

interface PlaceOrderButtonProps {
  onPress: () => void;
  disabled: boolean;
  loading: boolean;
}

export function PlaceOrderButton({ onPress, disabled, loading }: PlaceOrderButtonProps) {
  return (
    <View style={styles.container}>
      <Button
        title={loading ? 'Placing order...' : 'Place Order'}
        onPress={onPress}
        disabled={disabled || loading}
        variant="primary"
        style={styles.button}
      />
      {loading && <ActivityIndicator size="small" color="#fff" style={styles.spinner} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { margin: 16, position: 'relative' },
  button: { paddingVertical: 16 },
  spinner: { position: 'absolute', right: 24, top: 16 },
});
