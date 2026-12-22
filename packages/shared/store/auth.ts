import { create } from 'zustand';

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
  login: (user: User, accessToken: string, refreshToken: string) => void;
  logout: () => void;
  refreshSession: () => Promise<string>;
  setAccessToken: (token: string | null) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,

  login: (user, accessToken, _refreshToken: string) => {
    // In real app: store refreshToken in SecureStore
    set({ user, accessToken, isAuthenticated: true });
  },

  logout: () => {
    set({ user: null, accessToken: null, isAuthenticated: false });
    // In real app: clear SecureStore
  },

  refreshSession: async () => {
    // In real app: call POST /auth/refresh with refresh token
    const newToken = 'stub-token';
    get().setAccessToken(newToken);
    return newToken;
  },

  setAccessToken: (token: string | null) => {
    set({ accessToken: token, isAuthenticated: !!token });
  },
}));
