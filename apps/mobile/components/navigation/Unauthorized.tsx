import { View, Text, StyleSheet } from 'react-native';
import { Button } from '../ui';

interface UnauthorizedProps {
  onGoBack?: () => void;
  message?: string;
}

export const Unauthorized = ({
  onGoBack,
  message = 'You do not have permission to access this screen.',
}: UnauthorizedProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>Unauthorized</Text>
    <Text style={styles.message}>{message}</Text>
    {onGoBack && <Button title="Go Back" onPress={onGoBack} variant="primary" />}
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#FF3B30',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 24,
  },
});
