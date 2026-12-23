import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';

export default function DriverNavigationScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Navigation</Text>
      <Text>Navigation to merchant/customer coming soon</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
});