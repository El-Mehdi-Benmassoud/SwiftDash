import { Stack } from 'expo-router';
import { RequireAuth } from '@/components/navigation/RequireAuth';

export default function MerchantLayout() {
  return (
    <RequireAuth allowedRoles={['MERCHANT', 'ADMIN']} redirectTo="/(auth)/login">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="menu" options={{ title: 'Menu' }} />
        <Stack.Screen name="orders" options={{ title: 'Orders' }} />
      </Stack>
    </RequireAuth>
  );
}
