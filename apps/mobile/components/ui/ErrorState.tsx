import { View, Text, StyleSheet } from 'react-native';
import { Button } from './Button';

export interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  retryText?: string;
}

export const ErrorState = ({ message, onRetry, retryText = 'Retry' }: ErrorStateProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>Something went wrong</Text>
    <Text style={styles.message}>{message}</Text>
    {onRetry && <Button title={retryText} onPress={onRetry} variant="primary" />}
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#FF3B30',
    textAlign: 'center',
  },
  message: { fontSize: 16, color: '#8E8E93', textAlign: 'center', marginBottom: 16 },
});
