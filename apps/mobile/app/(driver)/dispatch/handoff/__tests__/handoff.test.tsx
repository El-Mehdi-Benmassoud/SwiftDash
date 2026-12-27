import { StyleSheet } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Order } from '@swiftdash/shared';

// The manual react-native mock omits StyleSheet.flatten and Switch, which RNTL
// needs for accessibility queries and host-component detection. Patch both here,
// mirroring components/orders/testSetup.tsx.
if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (s: unknown) => unknown }).flatten = (s: unknown) => s;
}
configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  },
} as unknown as Record<string, string>);

jest.mock('@/lib/api', () => ({
  api: {
    orders: { get: jest.fn(), fsmTransition: jest.fn() },
    dispatch: { recordEvent: jest.fn() },
  },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({
      accessToken: 'test-token',
      user: {
        id: 'driver-1',
        email: 'driver@example.com',
        firstName: 'Driver',
        lastName: 'One',
        phone: '',
        role: 'DRIVER',
        isActive: true,
        createdAt: '2026-12-21T10:00:00Z',
        updatedAt: '2026-12-21T10:00:00Z',
      },
      isAuthenticated: true,
      isLoading: false,
    }),
}));

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ dispatchId: 'dispatch-1', orderId: 'order-1' }),
}));

// Stub WebSocket so the screen's order.status.changed listener wires up without
// opening a real connection to localhost in tests.
const wsInstance = {
  onmessage: null as ((e: { data: string }) => void) | null,
  close: jest.fn(),
};
globalThis.WebSocket = (() => wsInstance) as unknown as typeof WebSocket;

import { api } from '@/lib/api';
import DriverHandoffScreen from '../index';

const ORDER_QUERY_KEY = ['orders', 'detail', 'order-1'];

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
});

const makeOrder = (status: string): Order => ({
  id: 'order-1',
  status,
  subtotal: 20,
  deliveryFee: 5,
  tax: 2,
  tip: 0,
  total: 27,
  paymentStatus: 'paid',
  items: [],
  createdAt: '2026-12-20T19:00:00Z',
});

// Prepopulate the query cache so the initial render is synchronous, then flush
// the React Query subscription update. No waitFor interval handle is left open.
const renderScreen = async (status = 'ready_for_pickup') => {
  (api.orders.get as jest.Mock).mockResolvedValue({ data: makeOrder(status) });
  queryClient.setQueryData(ORDER_QUERY_KEY, makeOrder(status));
  const utils = render(
    <QueryClientProvider client={queryClient}>
      <DriverHandoffScreen />
    </QueryClientProvider>
  );
  await act(async () => {});
  return utils;
};

let unmount: (() => void) | null = null;

afterEach(() => {
  unmount?.();
  unmount = null;
  wsInstance.close.mockClear();
  wsInstance.onmessage = null;
  queryClient.clear();
});

afterAll(() => {
  wsInstance.close();
});

beforeEach(() => {
  jest.clearAllMocks();
  (api.dispatch.recordEvent as jest.Mock).mockResolvedValue({ data: { ok: true } });
  (api.orders.fsmTransition as jest.Mock).mockResolvedValue({
    data: makeOrder('out_for_delivery'),
  });
});

describe('DriverHandoffScreen', () => {
  it('offers Arrived at Merchant when the order is ready for pickup', async () => {
    const { getByText, queryByText } = await renderScreen('ready_for_pickup');

    expect(getByText(/Order #/)).toBeTruthy();
    expect(getByText(/order-1/)).toBeTruthy();
    await waitFor(() => expect(getByText('Arrived at Merchant')).toBeTruthy());
    expect(queryByText('Set Out for Delivery')).toBeNull();
    expect(queryByText('Mark Delivered')).toBeNull();

    await act(async () => {
      fireEvent.press(getByText('Arrived at Merchant'));
    });
    expect(api.dispatch.recordEvent).toHaveBeenCalledWith('dispatch-1', {
      event: 'arrived_at_merchant',
    });
  });

  it('sequences Set Out for Delivery -> Mark Delivered via fsm-transition', async () => {
    const { getByText, queryByText } = await renderScreen('picked_up');

    await waitFor(() => expect(getByText('Set Out for Delivery')).toBeTruthy());
    await act(async () => {
      fireEvent.press(getByText('Set Out for Delivery'));
    });
    expect(api.orders.fsmTransition).toHaveBeenCalledWith(
      'order-1',
      'out_for_delivery',
      'driver-1'
    );

    (api.orders.get as jest.Mock).mockResolvedValue({ data: makeOrder('out_for_delivery') });
    act(() => {
      queryClient.setQueryData(ORDER_QUERY_KEY, makeOrder('out_for_delivery'));
    });
    await waitFor(() => expect(getByText('Mark Delivered')).toBeTruthy());
    expect(queryByText('Set Out for Delivery')).toBeNull();

    await act(async () => {
      fireEvent.press(getByText('Mark Delivered'));
    });
    expect(api.orders.fsmTransition).toHaveBeenCalledWith('order-1', 'delivered', 'driver-1');
  });

  it('shows 409 inline and rolls back the optimistic transition', async () => {
    const { getByText, queryByText } = await renderScreen('picked_up');

    await waitFor(() => expect(getByText('Set Out for Delivery')).toBeTruthy());

    (api.orders.fsmTransition as jest.Mock).mockRejectedValueOnce({
      response: {
        status: 409,
        data: { message: 'Cannot transition from picked_up to delivered.' },
      },
    });

    await act(async () => {
      fireEvent.press(getByText('Set Out for Delivery'));
    });
    await act(async () => {});
    expect(getByText('Cannot transition from picked_up to delivered.')).toBeTruthy();
    // Optimistic update rolled back: order is still picked_up, action still available.
    expect(queryByText('Set Out for Delivery')).toBeTruthy();

    (api.orders.fsmTransition as jest.Mock).mockResolvedValue({
      data: makeOrder('out_for_delivery'),
    });
    await act(async () => {
      fireEvent.press(getByText('Set Out for Delivery'));
    });
    act(() => {
      queryClient.setQueryData(ORDER_QUERY_KEY, makeOrder('out_for_delivery'));
    });
    expect(api.orders.fsmTransition).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(queryByText('Cannot transition from picked_up to delivered.')).toBeNull()
    );
  });

  it('enables the next action when order.status.changed arrives over WebSocket', async () => {
    queryClient.setQueryData(ORDER_QUERY_KEY, makeOrder('confirmed'));

    const { queryByText, getByText } = await renderScreen('confirmed');
    expect(queryByText('Arrived at Merchant')).toBeNull();

    // The screen invalidates (and refetches) the order query on order.status
    // changed; make that refetch resolve to ready_for_pickup.
    (api.orders.get as jest.Mock).mockResolvedValue({ data: makeOrder('ready_for_pickup') });

    wsInstance.onmessage!({
      data: JSON.stringify({
        type: 'order.status',
        payload: { orderId: 'order-1', status: 'ready_for_pickup' },
      }),
    });

    await waitFor(() => expect(getByText('Arrived at Merchant')).toBeTruthy());
  });
});
