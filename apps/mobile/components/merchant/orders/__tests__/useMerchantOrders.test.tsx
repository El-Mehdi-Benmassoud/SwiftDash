import { create, act } from 'react-test-renderer';
import { Text, View } from 'react-native';
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Order } from '@swiftdash/shared';
import { api } from '@/lib/api';
import { useMerchantOrders } from '../useMerchantOrders';

jest.mock('@/lib/api');
const mockList = api.orders.list as jest.Mock;

const queryClient = new QueryClient();

const baseOrder: Order = {
  id: 'order-1',
  status: 'created',
  subtotal: 10,
  deliveryFee: 0,
  tax: 0,
  tip: 0,
  total: 10,
  paymentStatus: 'paid',
  items: [],
  createdAt: '2024-01-01T00:00:00Z',
};

function Probe() {
  const { orders, isLoading, refetchInbox } = useMerchantOrders();
  return React.createElement(
    View,
    null,
    React.createElement(Text, { testID: 'orders' }, JSON.stringify(orders)),
    React.createElement(Text, { testID: 'loading' }, String(isLoading)),
    React.createElement('button', {
      onPress: refetchInbox,
      testID: 'refresh',
    })
  );
}

function renderProbe() {
  return create(
    React.createElement(QueryClientProvider, { client: queryClient }, React.createElement(Probe))
  );
}

function getText(renderer: any, testID: string) {
  const node = renderer.root.findAll((n: any) => n.props?.testID === testID)[0];
  return node?.props?.children;
}

describe('useMerchantOrders', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('fetches orders and filters to created|confirmed', async () => {
    mockList.mockResolvedValue({
      data: {
        content: [
          { ...baseOrder, id: 'a', status: 'created' },
          { ...baseOrder, id: 'b', status: 'preparing' },
          { ...baseOrder, id: 'c', status: 'confirmed' },
        ],
        total: 3,
        page: 0,
        size: 20,
      },
    });
    const renderer = renderProbe();
    // Flush microtasks until TanStack Query resolves the async query.
    let ordersText = getText(renderer, 'orders');
    for (let i = 0; i < 100 && ordersText === '[]'; i += 1) {
      await act(async () => {
        await new Promise(resolve => setTimeout(resolve, 0));
      });
      ordersText = getText(renderer, 'orders');
    }
    expect(mockList).toHaveBeenCalledWith({});
    const orders = JSON.parse(ordersText);
    expect(orders.map((o: any) => o.status).sort()).toEqual(['confirmed', 'created']);
    renderer.unmount();
  });

  it('refetchInbox invalidates the inbox query key', async () => {
    mockList.mockResolvedValue({ data: { content: [], total: 0, page: 0, size: 20 } });
    const invalidateSpy = jest.spyOn(queryClient, 'invalidateQueries');
    const renderer = renderProbe();
    await act(async () => {});
    const refresh = renderer.root.findAll((n: any) => n.props?.testID === 'refresh')[0];
    act(() => refresh.props.onPress());
    expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ['merchant', 'orders', 'inbox'] });
    renderer.unmount();
  });

  it('returns an empty array on error', async () => {
    mockList.mockRejectedValue(new Error('down'));
    const renderer = renderProbe();
    await act(async () => {});
    const ordersText = getText(renderer, 'orders');
    expect(JSON.parse(ordersText)).toEqual([]);
    renderer.unmount();
  });
});
