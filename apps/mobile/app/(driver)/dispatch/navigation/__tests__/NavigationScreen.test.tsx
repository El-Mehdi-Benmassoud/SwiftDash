import { configure, render, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DriverNavigationScreen from '../index';

configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
    view: 'div',
    button: 'button',
  },
} as any);

jest.mock('react-native', () => {
  const el = (tag: string) => (p: any) => ({
    $$typeof: Symbol.for('react.element'),
    type: tag,
    props: p,
    key: null,
    ref: null,
  });
  return {
    Text: el('span'),
    View: el('div'),
    TextInput: el('input'),
    Switch: el('input'),
    ScrollView: el('div'),
    Modal: el('div'),
    StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
    TouchableOpacity: (props: any) => el('button')({ ...props, onPress: props.onPress }),
    Pressable: el('div'),
    FlatList: ({ data, renderItem, ...props }: any) => {
      const items = (data || []).map((item: any, i: number) => renderItem({ item, index: i }));
      return el('div')({ ...props, children: items });
    },
    ActivityIndicator: () => el('div')({ 'data-testid': 'activity-indicator' }),
  };
});

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ dispatchId: 'dispatch-1', orderId: 'order-1' }),
}));

jest.mock('@/lib/api', () => ({
  api: {
    dispatch: {
      getTracking: jest.fn(),
      updateLocation: jest.fn(),
    },
  },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({
      accessToken: 'test-token',
      user: { id: 'driver-1', role: 'DRIVER', isActive: true },
      isAuthenticated: true,
      isLoading: false,
    }),
}));

jest.mock('@/components/driver/navigation', () => ({
  DispatchMap: ({ showRoute }: any) => (
    <div data-testid="dispatch-map">
      <div data-testid="map">
        <span>Map</span>
      </div>
      <div data-testid="marker-Merchant">
        <span>Merchant</span>
      </div>
      <div data-testid="marker-Customer">
        <span>Customer</span>
      </div>
      <div data-testid="marker-Driver">
        <span>Driver</span>
      </div>
      {showRoute && (
        <div data-testid="polyline">
          <span>Route</span>
        </div>
      )}
    </div>
  ),
}));

jest.mock('@/components/driver/navigation/useGpsPublish', () => ({
  useGpsPublish: () => ({
    isPublishing: false,
    lastError: null,
    lastPublishedAt: null,
    start: jest.fn(),
    stop: jest.fn(),
    publishNow: jest.fn(),
    __setGpsDenied: jest.fn(),
    __setAccessToken: jest.fn(),
  }),
}));

import { api } from '@/lib/api';

const renderScreen = (dispatch: any) => {
  (api.dispatch.getTracking as jest.Mock).mockResolvedValue({ data: dispatch });
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <DriverNavigationScreen />
    </QueryClientProvider>
  );
};

describe('DriverNavigationScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders dispatch pickup and dropoff addresses', async () => {
    const dispatch = {
      dispatchId: 'dispatch-1',
      orderId: 'order-1',
      driverUserId: 'driver-1',
      status: 'out_for_delivery',
      pickupAddress: '200 Merchant Row',
      dropoffAddress: '400 Customer Blvd',
      restaurantName: "Luigi's",
      merchantLatitude: 37.7749,
      merchantLongitude: -122.4194,
      customerLatitude: 37.7849,
      customerLongitude: -122.4294,
      driverLatitude: 37.7799,
      driverLongitude: -122.4244,
      updatedAt: new Date().toISOString(),
    };

    const { getByText } = renderScreen(dispatch);

    await waitFor(() => {
      expect(getByText('200 Merchant Row')).toBeTruthy();
    });

    expect(getByText('400 Customer Blvd')).toBeTruthy();
  });

  it('renders the map with driver, merchant, and customer markers when out_for_delivery', async () => {
    const dispatch = {
      dispatchId: 'dispatch-1',
      orderId: 'order-1',
      driverUserId: 'driver-1',
      status: 'out_for_delivery',
      pickupAddress: '200 Merchant Row',
      dropoffAddress: '400 Customer Blvd',
      restaurantName: "Luigi's",
      merchantLatitude: 37.7749,
      merchantLongitude: -122.4194,
      customerLatitude: 37.7849,
      customerLongitude: -122.4294,
      driverLatitude: 37.7799,
      driverLongitude: -122.4244,
      updatedAt: new Date().toISOString(),
    };

    const { getByText } = renderScreen(dispatch);

    await waitFor(() => {
      expect(getByText('Map')).toBeTruthy();
    });

    expect(getByText('Merchant')).toBeTruthy();
    expect(getByText('Customer')).toBeTruthy();
    expect(getByText('Driver')).toBeTruthy();
    expect(getByText('Route')).toBeTruthy();
  });

  it('does not render route polyline when not out_for_delivery', async () => {
    const dispatch = {
      dispatchId: 'dispatch-1',
      orderId: 'order-1',
      driverUserId: 'driver-1',
      status: 'ready_for_pickup',
      pickupAddress: '200 Merchant Row',
      dropoffAddress: '400 Customer Blvd',
      restaurantName: "Luigi's",
      merchantLatitude: 37.7749,
      merchantLongitude: -122.4194,
      customerLatitude: 37.7849,
      customerLongitude: -122.4294,
      driverLatitude: null,
      driverLongitude: null,
      updatedAt: new Date().toISOString(),
    };

    const { getByText, queryByText } = renderScreen(dispatch);

    await waitFor(() => {
      expect(getByText('Map')).toBeTruthy();
    });

    expect(getByText('Map')).toBeTruthy();
    expect(queryByText('Route')).toBeNull();
  });

  it('shows error state when dispatch is not found', async () => {
    (api.dispatch.getTracking as jest.Mock).mockResolvedValue({ data: null });

    const { getByText } = renderScreen(null as any);

    await act(async () => {});
    await waitFor(() => {
      expect(getByText('Dispatch not found')).toBeTruthy();
    });
  });
});
