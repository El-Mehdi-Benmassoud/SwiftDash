jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn().mockResolvedValue(undefined),
  getItemAsync: jest.fn().mockResolvedValue(null),
  deleteItemAsync: jest.fn().mockResolvedValue(undefined),
}));

import { useAuthStore } from './auth';
import type { User } from './auth';

describe('useAuthStore', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
  });

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    phone: '+1234567890',
    role: 'CUSTOMER' as 'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
  };

  describe('login', () => {
    it('stores user and access token, marks authenticated', async () => {
      const { login } = useAuthStore.getState();
      await login({ ...mockUser }, 'access-token', 'refresh-token');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.accessToken).toBe('access-token');
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('logout', () => {
    it('clears user, token, and authentication state', async () => {
      const { login, logout } = useAuthStore.getState();
      await login({ ...mockUser }, 'access-token', 'refresh-token');

      await logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.accessToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });

  describe('setAccessToken', () => {
    it('updates access token and authenticated state', () => {
      useAuthStore.getState().setAccessToken('new-token');

      const state = useAuthStore.getState();
      expect(state.accessToken).toBe('new-token');
      expect(state.isAuthenticated).toBe(true);
    });

    it('clears authentication when token is null', () => {
      useAuthStore.setState({ user: mockUser, accessToken: 'old-token', isAuthenticated: true });

      useAuthStore.getState().setAccessToken(null);

      const state = useAuthStore.getState();
      expect(state.accessToken).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });
  });

  describe('setUser', () => {
    it('updates user without changing auth status', () => {
      const newUser = { ...mockUser, firstName: 'Jane' };

      useAuthStore.getState().setUser(newUser);

      const state = useAuthStore.getState();
      expect(state.user).toEqual(newUser);
    });
  });

  describe('setLoading', () => {
    it('updates loading state', () => {
      useAuthStore.getState().setLoading(true);

      expect(useAuthStore.getState().isLoading).toBe(true);
    });
  });

  describe('refreshSession', () => {
    it('returns stub token when no refresh token', async () => {
      const { refreshSession } = useAuthStore.getState();
      const token = await refreshSession();
      expect(token).toBe('stub-token');
    });
  });

  describe('logout clears SecureStore', () => {
    it('calls SecureStore deleteItemAsync on logout', async () => {
      const SecureStore = jest.requireMock('expo-secure-store');
      const { login, logout } = useAuthStore.getState();

      await login({ ...mockUser }, 'access-token', 'refresh-token');

      await logout();

      expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith('swiftdash.refresh_token');
    });
  });
});
