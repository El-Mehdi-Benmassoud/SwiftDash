import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function DriverEarningsScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Earnings</Text>
      <Text>Per-trip payout and summaries coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});