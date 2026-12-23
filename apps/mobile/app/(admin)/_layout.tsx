import { Stack } from 'expo-router';
import { RequireAuth } from '@/components/navigation/RequireAuth';

export default function AdminLayout() {
  return (
    <RequireAuth allowedRoles={['ADMIN']} redirectTo="/(auth)/login">
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard' }} />
        <Stack.Screen name="zones" options={{ title: 'Zones' }} />
        <Stack.Screen name="promotions" options={{ title: 'Promotions' }} />
        <Stack.Screen name="moderation" options={{ title: 'Moderation' }} />
        <Stack.Screen name="throttling" options={{ title: 'Throttling' }} />
      </Stack>
    </RequireAuth>
  );
}
