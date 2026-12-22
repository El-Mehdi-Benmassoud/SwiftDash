import { View, Text, StyleSheet } from 'react-native';

export default function MerchantDashboardScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Merchant Dashboard</Text>
      <Text>Welcome to your restaurant dashboard</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
