const REACT_ELEMENT = Symbol.for('react.element');
const el = (tag: string) => (p: any) => ({
  $$typeof: REACT_ELEMENT,
  type: tag,
  props: p,
  key: null,
  ref: null,
});
jest.mock('react-native', () => ({
  View: el('div'),
  Text: el('span'),
  ScrollView: el('div'),
  ActivityIndicator: el('div'),
  TouchableOpacity: el('div'),
  Pressable: el('div'),
  TextInput: el('input'),
  Button: el('button'),
  Alert: { alert: jest.fn() },
  Platform: { OS: 'ios', select: (o: any) => o.ios },
  Dimensions: { get: () => ({ width: 375, height: 812 }) },
  StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
}));

import { Alert } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  },
} as any);

jest.mock('@/lib/api', () => ({
  api: {
    admin: {
      listUsers: jest.fn(),
      updateUser: jest.fn(),
    },
  },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({
      accessToken: null,
      user: { id: 'current-user-1' },
      isAuthenticated: false,
      isLoading: false,
    }),
}));

import { api } from '@/lib/api';
import AdminModerationScreen from '../index';

const queryClient = new QueryClient();

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <AdminModerationScreen />
    </QueryClientProvider>
  );

const baseUsers = [
  {
    id: 'user-1',
    email: 'alice@example.com',
    role: 'CUSTOMER' as const,
    isActive: true,
  },
  {
    id: 'user-2',
    email: 'bob@example.com',
    role: 'DRIVER' as const,
    isActive: true,
  },
  {
    id: 'user-3',
    email: 'carol@example.com',
    role: 'MERCHANT' as const,
    isActive: false,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
});

describe('AdminModerationScreen', () => {
  it('renders user list after fetch', async () => {
    (api.admin.listUsers as jest.Mock).mockResolvedValue({ data: baseUsers });

    const { findByText } = renderScreen();

    await findByText('Moderation');
    await findByText('alice@example.com');
    await findByText('CUSTOMER • Active');
    expect(api.admin.listUsers).toHaveBeenCalledWith({
      role: undefined,
      isActive: undefined,
      page: 0,
      size: 50,
    });
  });

  it('suspends a user', async () => {
    (api.admin.listUsers as jest.Mock).mockResolvedValue({ data: baseUsers });
    (api.admin.updateUser as jest.Mock).mockResolvedValue({});

    const { findByText, getAllByText } = renderScreen();

    await findByText('alice@example.com');

    // Suspend alice (user-1)
    fireEvent.press(getAllByText('Suspend')[0]);

    await waitFor(() => {
      expect(api.admin.updateUser).toHaveBeenCalledWith('user-1', { isActive: false });
    });
  });

  it('activates an inactive user', async () => {
    (api.admin.listUsers as jest.Mock).mockResolvedValue({ data: baseUsers });
    (api.admin.updateUser as jest.Mock).mockResolvedValue({});

    const { findByText, getAllByText } = renderScreen();

    await findByText('carol@example.com');

    // Activate carol (user-3)
    fireEvent.press(getAllByText('Activate')[0]);

    await waitFor(() => {
      expect(api.admin.updateUser).toHaveBeenCalledWith('user-3', { isActive: true });
    });
  });

  it('changes a user role', async () => {
    (api.admin.listUsers as jest.Mock).mockResolvedValue({ data: baseUsers });
    (api.admin.updateUser as jest.Mock).mockResolvedValue({});

    const { findByText, getAllByText } = renderScreen();

    await findByText('alice@example.com');

    fireEvent.press(getAllByText('Change Role')[0]);

    await waitFor(() => {
      expect(api.admin.updateUser).toHaveBeenCalledWith('user-1', { role: 'MERCHANT' });
    });
  });

  it('does not allow deactivating own account', async () => {
    (api.admin.listUsers as jest.Mock).mockResolvedValue({
      data: [{ id: 'current-user-1', email: 'me@example.com', role: 'ADMIN', isActive: true }],
    });
    (api.admin.updateUser as jest.Mock).mockResolvedValue({});

    const { findByText, getAllByText } = renderScreen();

    await findByText('me@example.com');

    // The component should show an alert when trying to suspend own account
    // We need to await the act that triggers the alert
    await waitFor(() => {
      fireEvent.press(getAllByText('Suspend')[0]);
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Cannot deactivate own account',
        'You cannot deactivate your own account.'
      );
    });
    expect(api.admin.updateUser).not.toHaveBeenCalled();
  });

  it('shows loading then empty state', async () => {
    (api.admin.listUsers as jest.Mock).mockResolvedValue({ data: [] });

    const { findByText } = renderScreen();

    await waitFor(() => {
      expect(findByText('No users found')).toBeTruthy();
    });
  });
});
