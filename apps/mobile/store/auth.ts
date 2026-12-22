import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  role: 'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN';
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string>;
  setAccessToken: (token: string | null) => void;
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: true,

      login: async (user: User, accessToken: string, refreshToken: string) => {
        await SecureStore.setItemAsync('swiftdash.refresh_token', refreshToken);
        set({ user, accessToken, isAuthenticated: true, isLoading: false });
      },

      logout: async () => {
        await SecureStore.deleteItemAsync('swiftdash.refresh_token');
        set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
      },

      refreshSession: async () => {
        try {
          const refreshToken = await SecureStore.getItemAsync('swiftdash.refresh_token');
          if (!refreshToken) {
            // Return stub token when no refresh token available (for testing/offline mode)
            const newToken = 'stub-token';
            get().setAccessToken(newToken);
            return newToken;
          }
          // TODO: Call POST /auth/refresh with refresh token
          // const response = await apiClient.post('/auth/refresh', { refreshToken });
          // const { accessToken, user } = response.data;
          // get().login(user, accessToken, refreshToken);
          // return accessToken;
          const newToken = 'stub-token';
          get().setAccessToken(newToken);
          return newToken;
        } catch (error) {
          get().logout();
          throw error;
        }
      },

      setAccessToken: (token: string | null) =>
        set({ accessToken: token, isAuthenticated: !!token }),

      setUser: (user: User | null) => set({ user }),

      setLoading: (loading: boolean) => set({ isLoading: loading }),
    }),
    {
      name: 'swiftdash-auth',
      storage: createJSONStorage(() => ({
        getItem: async (name: string) => {
          const value = await SecureStore.getItemAsync(name);
          return value ?? null;
        },
        setItem: async (name: string, value: string) => SecureStore.setItemAsync(name, value),
        removeItem: async (name: string) => SecureStore.deleteItemAsync(name),
      })),
      partialize: (state: AuthState) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export const useAuth = () => {
  const store = useAuthStore();
  return {
    ...store,
    login: store.login,
    logout: store.logout,
    refreshSession: store.refreshSession,
  };
};
