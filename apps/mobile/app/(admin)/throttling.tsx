import { View, Text, StyleSheet } from 'react-native';

export default function AdminThrottlingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Throttling Configuration</Text>
      <Text>Manage API rate limits and circuit breakers</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
