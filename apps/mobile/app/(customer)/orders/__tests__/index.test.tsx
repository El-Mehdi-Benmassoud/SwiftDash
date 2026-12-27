import { Alert } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { act } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// RNTL needs StyleSheet.flatten and host-component names; mirror
// components/orders/testSetup.tsx which patches the shared react-native mock.
import { StyleSheet } from 'react-native';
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
  },
} as any);

// Spread the real react-native mock so all host components (View, Text,
// Badge, Button, Card, ...) render as traversable host elements, then override
// FlatList so each order row is rendered and addressable by RNTL queries.
// `jest.requireActual` and `require` are both allowed inside jest.mock factories.
jest.mock('react-native', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    Alert: { alert: jest.fn() },
    FlatList: ({ data, renderItem, ...props }: any) =>
      React.createElement(
        'div',
        props,
        ...(data || []).map((item: any, i: number) =>
          React.createElement('div', { key: String(i) }, renderItem({ item, index: i }))
        )
      ),
  };
});

// jest.mock below resolves via the mapper entry in jest.config.js; the factory
// replaces the store entirely so its SecureStore dependency is never loaded.
jest.mock('@swiftdash/shared/store/auth', () => ({
  useAuthStore: (selector: any) => selector({ accessToken: 'test-token' }),
}));

jest.mock('@/lib/api', () => ({
  api: {
    orders: {
      list: jest.fn(),
      cancel: jest.fn(),
    },
  },
}));

import { api } from '@/lib/api';
import OrdersScreen from '../index';

const mockList = api.orders.list as jest.Mock;
const mockCancel = api.orders.cancel as jest.Mock;

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <OrdersScreen />
    </QueryClientProvider>
  );

const baseOrder = {
  id: 'order-1',
  status: 'created',
  subtotal: 20,
  deliveryFee: 5,
  tax: 2,
  tip: 0,
  total: 27,
  paymentStatus: 'paid',
  items: [{ id: 'i1', menuItemId: 'm1', quantity: 1, unitPrice: 20, notes: '' }],
  createdAt: '2026-12-20T19:00:00Z',
};

const listRespondsWith = (content: any[], total: number, page = 0, size = 20) => {
  mockList.mockResolvedValue({ data: { content, total, page, size } });
};

describe('OrdersScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('fetches the order history list for the current customer (status=all, page 0)', async () => {
    listRespondsWith([baseOrder], 1);
    const { getByText } = renderScreen();
    await waitFor(() =>
      expect(mockList).toHaveBeenCalledWith({ status: undefined, page: 0, size: 20 })
    );
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());
    await waitFor(() => expect(getByText('$27.00')).toBeTruthy());
    await waitFor(() => expect(getByText('1 item')).toBeTruthy());
  });

  it('applies a status filter and paginates the history list', async () => {
    listRespondsWith([baseOrder], 45);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());

    fireEvent.press(getByText('Created'));
    await waitFor(() =>
      expect(mockList).toHaveBeenCalledWith({ status: 'created', page: 0, size: 20 })
    );
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());

    fireEvent.press(getByText('Next'));
    await waitFor(() =>
      expect(mockList).toHaveBeenCalledWith({ status: 'created', page: 1, size: 20 })
    );
  });

  it('shows a loading state while the first request is in flight', async () => {
    let resolveList: any;
    mockList.mockImplementation(() => new Promise(resolve => (resolveList = resolve)));
    const { getByText, queryByText } = renderScreen();
    expect(queryByText('Order #order-1')).toBeNull();
    expect(queryByText('Failed to load orders')).toBeNull();

    await act(async () => {
      resolveList({ data: { content: [baseOrder], total: 1, page: 0, size: 20 } });
    });
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());
  });

  it('shows an empty state when there are no orders', async () => {
    listRespondsWith([], 0);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('No orders yet')).toBeTruthy());
  });

  it('shows an error state when the list request fails', async () => {
    mockList.mockRejectedValue(new Error('down'));
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Failed to load orders. Please try again.')).toBeTruthy());
  });

  it('cancels an order in a cancellable status', async () => {
    listRespondsWith([baseOrder], 1);
    mockCancel.mockResolvedValue({
      data: { ...baseOrder, status: 'cancelled', paymentStatus: 'paid' },
    });
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());

    fireEvent.press(getByText('Cancel'));
    await waitFor(() =>
      expect(mockCancel).toHaveBeenCalledWith('order-1', {
        cancelledBy: 'customer',
        cancellationReason: 'Customer requested cancellation',
      })
    );
  });

  it('does not offer Cancel for non-cancellable statuses', async () => {
    listRespondsWith([{ ...baseOrder, status: 'delivered' }], 1);
    const { queryByText, getByText } = renderScreen();
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());
    expect(queryByText('Cancel')).toBeNull();
    expect(mockCancel).not.toHaveBeenCalled();
  });

  it('handles a 409 conflict inline when cancelling', async () => {
    listRespondsWith([baseOrder], 1);
    const error = new Error('Cannot cancel');
    (error as any).response = { status: 409, data: { message: 'Order is already cancelled' } };
    mockCancel.mockRejectedValue(error);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());
    const alertSpy = Alert.alert as jest.Mock;

    fireEvent.press(getByText('Cancel'));
    await waitFor(() => expect(alertSpy).toHaveBeenCalled());
    const [title, message] = alertSpy.mock.calls[0];
    expect(title).toBe('Cancel failed');
    expect(message).toContain('already cancelled');
  });

  it('shows a refund banner when a paid order is cancelled', async () => {
    listRespondsWith([baseOrder], 1);
    mockCancel.mockResolvedValue({
      data: { ...baseOrder, status: 'cancelled', paymentStatus: 'paid', total: 27 },
    });
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());

    fireEvent.press(getByText('Cancel'));
    await waitFor(() => expect(getByText(/Refund issued/)).toBeTruthy());
  });

  it('refreshes the cancelled row and shows a refund banner on order.cancelled WS message', async () => {
    const instances: any[] = [];
    (global.WebSocket as any) = class {
      static CONNECTING = 0;
      static OPEN = 1;
      static CLOSING = 2;
      static CLOSED = 3;
      readyState = 1;
      onopen: any = null;
      onmessage: any = null;
      onclose: any = null;
      onerror: any = null;
      send = jest.fn();
      close = jest.fn();
      constructor(public url: string) {
        instances.push(this);
      }
    };

    listRespondsWith([{ ...baseOrder, status: 'created', paymentStatus: 'paid' }], 1);
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Order #order-1')).toBeTruthy());
    await waitFor(() => expect(getByText('created')).toBeTruthy());

    const ws = instances[0];
    act(() => {
      ws.onmessage?.({
        data: JSON.stringify({
          eventType: 'order.cancelled',
          orderId: 'order-1',
          status: 'cancelled',
          refundAmount: 27,
        }),
      } as any);
    });

    await waitFor(() => expect(getByText('cancelled')).toBeTruthy());
    await waitFor(() => expect(getByText(/Refund issued/)).toBeTruthy());
  });
});
