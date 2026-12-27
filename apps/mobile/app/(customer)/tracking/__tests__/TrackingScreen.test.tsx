import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { configure } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

// RNTL accessibility queries call StyleSheet.flatten on every styled element.
if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (style: unknown) => unknown }).flatten = (style: unknown) =>
    style;
}

configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  } as unknown as Record<string, string>,
} as any);

jest.mock('@/lib/api');
import { api } from '@/lib/api';
const mockApi = api as jest.Mocked<typeof api>;

jest.mock('../useTracking', () => ({
  useTracking: jest.fn(),
}));
import { useTracking } from '../useTracking';

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({ accessToken: 'token', user: null, isAuthenticated: true, isLoading: false }),
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: jest.fn(), push: jest.fn() }),
  useLocalSearchParams: jest.fn(),
}));
import { useLocalSearchParams } from 'expo-router';
const mockUseLocalSearchParams = useLocalSearchParams as jest.Mock;

jest.mock('@/components/map', () => ({
  TrackingMap: jest.fn(() => null),
  AnimatedDriverMarker: jest.fn(() => null),
  RoutePolyline: jest.fn(() => null),
}));
import { TrackingMap } from '@/components/map';

import TrackingScreenRoute from '../[orderId]';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 0 } },
});

const baseOrder = {
  id: 'order-1',
  customerUserId: 'customer-1',
  restaurantId: 'rest-1',
  driverUserId: 'driver-1',
  status: 'created',
  items: [{ menuItemId: 'm1', menuItemName: 'Pizza', quantity: 1, price: 10, notes: '' }],
  deliveryAddress: '123 Main St',
  subtotal: 10,
  deliveryFee: 3,
  tax: 1,
  tip: 0,
  total: 14,
  paymentStatus: 'paid',
  etaMin: 20,
  createdAt: '2026-12-21T10:00:00Z',
  updatedAt: '2026-12-21T10:00:00Z',
};

const driverLocation = {
  driverUserId: 'driver-1',
  latitude: 37.77,
  longitude: -122.43,
  updatedAt: new Date().toISOString(),
  ttlSeconds: 300,
};

const renderScreen = async (
  trackingReturn: any,
  orderOverrides: any = {}
): Promise<ReturnType<typeof render>> => {
  (useTracking as jest.Mock).mockReturnValue(trackingReturn);
  mockUseLocalSearchParams.mockReturnValue({ orderId: 'order-1' });
  (mockApi.orders.get as jest.Mock).mockResolvedValue({
    data: { ...baseOrder, ...orderOverrides },
  });

  const utils = render(
    React.createElement(
      QueryClientProvider,
      { client: queryClient },
      React.createElement(TrackingScreenRoute)
    )
  );
  await waitFor(() => expect(mockApi.orders.get).toHaveBeenCalledWith('order-1'));
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });
  return utils;
};

beforeEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
});

describe('TrackingScreenRoute', () => {
  it('shows the order id, status, ETA, and the route once out for delivery', async () => {
    const { getByText } = await renderScreen(
      {
        status: 'out_for_delivery',
        etaMin: 12,
        driverLocation,
        driverStale: false,
        driverOffline: false,
        isConnected: true,
        reconnect: jest.fn(),
      },
      { status: 'out_for_delivery' }
    );

    expect(getByText('Order #order-1')).toBeTruthy();
    expect(getByText('12 min')).toBeTruthy();
    expect((TrackingMap as jest.Mock).mock.calls[0][0].showRoute).toBe(true);
  });

  it('hides the route polyline before the order is out for delivery', async () => {
    await renderScreen(
      {
        status: 'preparing',
        etaMin: 20,
        driverLocation,
        driverStale: false,
        driverOffline: false,
        isConnected: true,
        reconnect: jest.fn(),
      },
      { status: 'preparing' }
    );

    expect((TrackingMap as jest.Mock).mock.calls[0][0].showRoute).toBe(false);
  });

  it('passes the driver location to the animated marker', async () => {
    await renderScreen(
      {
        status: 'out_for_delivery',
        etaMin: 8,
        driverLocation: { ...driverLocation, latitude: 37.77, longitude: -122.43 },
        driverStale: false,
        driverOffline: false,
        isConnected: true,
        reconnect: jest.fn(),
      },
      { status: 'out_for_delivery' }
    );

    expect((TrackingMap as jest.Mock).mock.calls[0][0].driverLocation).toEqual({
      latitude: 37.77,
      longitude: -122.43,
    });
  });

  it('shows a stale banner when the driver location is stale', async () => {
    const { getByText } = await renderScreen(
      {
        status: 'out_for_delivery',
        etaMin: 10,
        driverLocation,
        driverStale: true,
        driverOffline: false,
        isConnected: true,
        reconnect: jest.fn(),
      },
      { status: 'out_for_delivery' }
    );

    expect(getByText('Driver location is stale - GPS signal lost')).toBeTruthy();
  });

  it('shows an offline banner with a reconnect button', async () => {
    const reconnect = jest.fn();
    const { getByText } = await renderScreen(
      {
        status: 'out_for_delivery',
        etaMin: 10,
        driverLocation: null,
        driverStale: true,
        driverOffline: true,
        isConnected: false,
        reconnect,
      },
      { status: 'out_for_delivery', driverUserId: 'driver-1' }
    );

    expect(getByText('Driver went offline - reassignment requested')).toBeTruthy();
    expect(getByText('Reconnect')).toBeTruthy();
    fireEvent.press(getByText('Reconnect'));
    expect(reconnect).toHaveBeenCalled();
  });

  it('renders an error state when the order fails to load', async () => {
    (mockApi.orders.get as jest.Mock).mockRejectedValue(new Error('down'));
    mockUseLocalSearchParams.mockReturnValue({ orderId: 'order-1' });
    const { getByText } = render(
      React.createElement(
        QueryClientProvider,
        { client: queryClient },
        React.createElement(TrackingScreenRoute)
      )
    );
    await waitFor(() => expect(getByText('Failed to load order. Please try again.')).toBeTruthy());
  });
});
