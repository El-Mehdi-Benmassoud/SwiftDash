import { create } from 'zustand';
import { SecureStoreAuth } from '../auth/secureStore';

interface User {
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
  login: (user: User, accessToken: string, refreshToken: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string>;
  setAccessToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  login: async (user, accessToken, refreshToken) => {
    await SecureStoreAuth.setRefreshToken(refreshToken);
    set({ user, accessToken, isAuthenticated: true });
  },

  logout: async () => {
    await SecureStoreAuth.deleteRefreshToken();
    set({ user: null, accessToken: null, isAuthenticated: false });
  },

  refreshSession: async () => {
    const refreshToken = await SecureStoreAuth.getRefreshToken();
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }
    // In real app: call POST /auth/refresh with refresh token
    const newToken = 'stub-token'; // Replace with actual API call
    get().setAccessToken(newToken);
    return newToken;
  },

  setAccessToken: (token: string | null) => {
    set({ accessToken: token, isAuthenticated: !!token });
  },
}));
