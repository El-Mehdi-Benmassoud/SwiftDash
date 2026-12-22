import { View, Text, StyleSheet } from 'react-native';

export default function AdminModerationScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Moderation</Text>
      <Text>Manage users, drivers, and merchants</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});
