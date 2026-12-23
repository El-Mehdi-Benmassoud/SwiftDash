import { View, Text, StyleSheet } from 'react-native';

export default function AdminThrottlingScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Throttling Config</Text>
      <Text>Rate limit config coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
