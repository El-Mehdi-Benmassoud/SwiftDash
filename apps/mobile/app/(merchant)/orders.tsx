import { View, Text, StyleSheet } from 'react-native';

export default function MerchantOrdersScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Inbox</Text>
      <Text>Order management coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
