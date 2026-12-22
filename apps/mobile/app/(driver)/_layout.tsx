import { Stack } from 'expo-router';
import { RequireAuth } from '@/components/navigation/RequireAuth';

export default function DriverLayout() {
  return (
    <RequireAuth allowedRoles={['DRIVER', 'ADMIN']} redirectTo="/(auth)/login">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="offers" options={{ title: 'Offers' }} />
        <Stack.Screen name="navigation" options={{ title: 'Navigation' }} />
        <Stack.Screen name="pod" options={{ title: 'Proof of Delivery' }} />
        <Stack.Screen name="earnings" options={{ title: 'Earnings' }} />
      </Stack>
    </RequireAuth>
  );
}
