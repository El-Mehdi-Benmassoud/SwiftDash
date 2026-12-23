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
export declare const useAuthStore: import("zustand").UseBoundStore<import("zustand").StoreApi<AuthState>>;
export {};
//# sourceMappingURL=auth.d.ts.map