import { View, Text, StyleSheet } from 'react-native';

export default function AdminZonesScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Zone Management</Text>
      <Text>Zone CRUD coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
