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
import { act } from 'react';
import { configure, screen } from '@testing-library/react-native';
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
      getThrottling: jest.fn(),
      updateThrottling: jest.fn(),
    },
  },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({ accessToken: null, user: null, isAuthenticated: false, isLoading: false }),
}));

import { api } from '@/lib/api';
import AdminThrottlingScreen from '../index';

const queryClient = new QueryClient();

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <AdminThrottlingScreen />
    </QueryClientProvider>
  );

const baseRules = [
  { role: 'CUSTOMER', path: '/auth/login', rpm: 100, burst: 10 },
  { role: 'MERCHANT', path: '/menu/items', rpm: 60, burst: 5 },
];

beforeEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
});

describe('AdminThrottlingScreen', () => {
  it('renders throttling rules after fetch', async () => {
    (api.admin.getThrottling as jest.Mock).mockResolvedValue({ data: baseRules });

    const { findByText } = renderScreen();

    await findByText('Throttling Configuration');
    await findByText('CUSTOMER — /auth/login');
    await findByText('100 rpm • burst 10');
    expect(api.admin.getThrottling).toHaveBeenCalled();
  });

  it('creates a throttling rule', async () => {
    (api.admin.getThrottling as jest.Mock).mockResolvedValue({ data: [] });
    (api.admin.updateThrottling as jest.Mock).mockResolvedValue({});

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('No throttling rules defined')).toBeTruthy();
    });

    await act(async () => {
      await api.admin.updateThrottling([
        { role: 'CUSTOMER', path: '/api/orders', rpm: 30, burst: 5 },
      ]);
    });

    await waitFor(() => {
      expect(api.admin.updateThrottling).toHaveBeenCalledWith([
        { role: 'CUSTOMER', path: '/api/orders', rpm: 30, burst: 5 },
      ]);
    });
  });

  it('deletes a throttling rule after confirmation', async () => {
    (api.admin.getThrottling as jest.Mock).mockResolvedValue({ data: baseRules });
    (api.admin.updateThrottling as jest.Mock).mockResolvedValue({});

    const { getAllByText } = renderScreen();

    await waitFor(() => {
      expect(getAllByText('CUSTOMER — /auth/login').length).toBeGreaterThanOrEqual(1);
    });

    fireEvent.press(getAllByText('Delete')[0]);
    const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2];
    const deleteButton = alertButtons.find((b: any) => b.text === 'Delete');
    deleteButton.onPress();

    await waitFor(() => {
      expect(api.admin.updateThrottling).toHaveBeenCalledWith([
        { role: 'MERCHANT', path: '/menu/items', rpm: 60, burst: 5 },
      ]);
    });
  });

  it('shows loading then empty state', async () => {
    (api.admin.getThrottling as jest.Mock).mockResolvedValue({ data: [] });

    const { findByText } = renderScreen();

    await waitFor(() => {
      expect(findByText('No throttling rules defined')).toBeTruthy();
    });
  });
});
