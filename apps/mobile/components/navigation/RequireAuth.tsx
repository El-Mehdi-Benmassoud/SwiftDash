import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { useEffect } from 'react';

interface RequireAuthProps {
  children: React.ReactNode;
  allowedRoles?: ('CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN')[];
  redirectTo?: string;
}

export function RequireAuth({
  children,
  allowedRoles,
  redirectTo = '/(auth)/login',
}: RequireAuthProps) {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        router.replace(redirectTo as any);
      } else if (allowedRoles && user && !allowedRoles.includes(user.role)) {
        // Redirect to appropriate panel based on role
        const roleRedirects: Record<string, string> = {
          CUSTOMER: '/(customer)',
          MERCHANT: '/(merchant)',
          DRIVER: '/(driver)',
          ADMIN: '/(admin)',
        };
        router.replace(roleRedirects[user.role] || (redirectTo as any));
      }
    }
  }, [isAuthenticated, isLoading, user, router, allowedRoles, redirectTo]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (!isAuthenticated || (allowedRoles && user && !allowedRoles.includes(user.role))) {
    return null;
  }

  return <>{children}</>;
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#8E8E93',
  },
});
