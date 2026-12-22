import { Tabs } from 'expo-router';
import { RequireAuth } from '@/components/navigation/RequireAuth';

export default function CustomerLayout() {
  return (
    <RequireAuth allowedRoles={['CUSTOMER', 'ADMIN']} redirectTo="/(auth)/login">
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#8E8E93',
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Discover' }} />
        <Tabs.Screen name="cart" options={{ title: 'Cart' }} />
        <Tabs.Screen name="orders" options={{ title: 'Orders' }} />
      </Tabs>
    </RequireAuth>
  );
}
