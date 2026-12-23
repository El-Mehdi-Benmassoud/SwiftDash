import { create } from 'zustand';
import { SecureStoreAuth } from '../auth/secureStore';
export const useAuthStore = create((set, get) => ({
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
    setAccessToken: (token) => {
        set({ accessToken: token, isAuthenticated: !!token });
    },
}));
//# sourceMappingURL=auth.js.map