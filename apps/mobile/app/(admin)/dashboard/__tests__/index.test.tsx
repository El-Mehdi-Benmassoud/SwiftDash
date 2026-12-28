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
  FlatList: el('div'),
  Alert: { alert: jest.fn() },
  Platform: { OS: 'ios', select: (o: any) => o.ios },
  Dimensions: { get: () => ({ width: 375, height: 812 }) },
  StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
}));

import { Alert } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, waitFor } from '@testing-library/react-native';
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
      getDashboardStats: jest.fn(),
    },
    dispatch: {
      listOffers: jest.fn(),
    },
  },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({ accessToken: null, user: null, isAuthenticated: false, isLoading: false }),
}));

const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
  useLocalSearchParams: () => ({}),
}));

import { api } from '@/lib/api';
import AdminDashboardScreen from '../index';

const queryClient = new QueryClient();

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <AdminDashboardScreen />
    </QueryClientProvider>
  );

const baseStats = {
  activeOrders: 12,
  driversOnline: 5,
  merchantsOnline: 3,
  alerts: [
    { type: 'driver.offline', message: 'Driver went offline', driverUserId: 'drv-1' },
    { type: 'order.delayed', message: 'Order delayed', orderId: 'ord-9' },
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
});

describe('AdminDashboardScreen', () => {
  it('renders loading state initially then stats when resolved', async () => {
    (api.admin.getDashboardStats as jest.Mock).mockResolvedValue({ data: baseStats });
    (api.dispatch.listOffers as jest.Mock).mockResolvedValue({ data: [] });

    const { findByText } = renderScreen();

    await findByText('Admin Dashboard');
    await findByText('12');
    expect(api.admin.getDashboardStats).toHaveBeenCalled();
  });

  it('renders dashboard stats after fetch', async () => {
    (api.admin.getDashboardStats as jest.Mock).mockResolvedValue({ data: baseStats });
    (api.dispatch.listOffers as jest.Mock).mockResolvedValue({ data: [] });

    const { getByText, findByText } = renderScreen();

    await waitFor(() => {
      expect(getByText('12')).toBeTruthy();
    });

    await findByText('Drivers Online');
    await findByText('Merchants Online');
    expect(api.admin.getDashboardStats).toHaveBeenCalled();
  });

  it('shows pending offer count', async () => {
    (api.admin.getDashboardStats as jest.Mock).mockResolvedValue({
      data: { ...baseStats, activeOrders: 0 },
    });
    (api.dispatch.listOffers as jest.Mock).mockResolvedValue({
      data: [
        { id: 'offer-1', status: 'offered' },
        { id: 'offer-2', status: 'offered' },
        { id: 'offer-3', status: 'accepted' },
      ],
    });

    const { findByText } = renderScreen();

    await waitFor(() => {
      expect(api.dispatch.listOffers).toHaveBeenCalledWith({ status: 'offered' });
    });

    await findByText('2');
  });

  it('renders active alerts list', async () => {
    (api.admin.getDashboardStats as jest.Mock).mockResolvedValue({ data: baseStats });
    (api.dispatch.listOffers as jest.Mock).mockResolvedValue({ data: [] });

    const { getByText, getAllByText } = renderScreen();

    await waitFor(() => {
      expect(getByText('driver.offline')).toBeTruthy();
    });
    expect(getByText('Driver went offline')).toBeTruthy();
    expect(getAllByText('ACTIVE').length).toBeGreaterThanOrEqual(1);
  });

  it('shows empty state when no alerts', async () => {
    (api.admin.getDashboardStats as jest.Mock).mockResolvedValue({
      data: { ...baseStats, alerts: [] },
    });
    (api.dispatch.listOffers as jest.Mock).mockResolvedValue({ data: [] });

    const { getByText } = renderScreen();

    await waitFor(() => {
      expect(getByText('No active alerts')).toBeTruthy();
    });
  });

  it('handles stats fetch error gracefully', async () => {
    (api.admin.getDashboardStats as jest.Mock).mockRejectedValue(new Error('network error'));
    (api.dispatch.listOffers as jest.Mock).mockResolvedValue({ data: [] });

    const { getByText } = renderScreen();

    await waitFor(() => {
      expect(getByText('network error')).toBeTruthy();
    });
    expect(Alert.alert).not.toHaveBeenCalled();
  });
});
