import { useAuthStore } from '@/store/auth';
import { useLogin, useRegister, useRefreshToken } from '@/lib/api/hooks';

/**
 * Higher-level auth hook combining Zustand store state with TanStack Query mutations.
 * Provides login/register/refresh/logout actions and derived auth state.
 */
export function useAuth() {
  const store = useAuthStore();
  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const refreshMutation = useRefreshToken();

  const login = async (email: string, password: string) => {
    const result = await loginMutation.mutateAsync({ email, password });
    return result;
  };

  const register = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    role?: string;
  }) => {
    return registerMutation.mutateAsync(data);
  };

  const refresh = async () => {
    return refreshMutation.mutateAsync();
  };

  const logout = async () => {
    await store.logout();
  };

  return {
    // State from Zustand store
    user: store.user,
    accessToken: store.accessToken,
    isAuthenticated: store.isAuthenticated,
    isLoading: store.isLoading,
    // Actions
    login,
    register,
    refresh,
    logout,
    // TanStack Query mutation states
    isLoginLoading: loginMutation.isPending,
    isRegisterLoading: registerMutation.isPending,
    isRefreshing: refreshMutation.isPending,
    loginError: loginMutation.error,
    registerError: registerMutation.error,
    refreshError: refreshMutation.error,
  };
}
