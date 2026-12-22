import { Stack } from 'expo-router';
import { Providers } from '@/providers/Providers';
import { useAuthStore } from '@/store/auth';
import { useEffect } from 'react';

export default function RootLayout() {
  const { isLoading, setLoading } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      // TODO: Check SecureStore for refresh token and restore session
      // For now, just set loading to false
      setLoading(false);
    };
    initAuth();
  }, [setLoading]);

  if (isLoading) {
    return null;
  }

  return (
    <Providers>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" options={{ presentation: 'modal' }} />
        <Stack.Screen name="(customer)" />
        <Stack.Screen name="(merchant)" />
        <Stack.Screen name="(driver)" />
        <Stack.Screen name="(admin)" />
      </Stack>
    </Providers>
  );
}
