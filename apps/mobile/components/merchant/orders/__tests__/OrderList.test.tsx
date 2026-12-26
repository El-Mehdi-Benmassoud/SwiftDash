import { create } from 'react-test-renderer';
import React from 'react';
import { FlatList } from 'react-native';
import { OrderList } from '../OrderList';
import { Order } from '@swiftdash/shared';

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

describe('OrderList', () => {
  it('renders orders with totals', () => {
    const renderer = create(
      React.createElement(OrderList, {
        orders: [baseOrder],
        isLoading: false,
        isError: false,
        onRetry: () => {},
        onPress: () => {},
      })
    );
    const flatLists = renderer.root.findAll((node: any) => node.type === FlatList);
    expect(flatLists).toHaveLength(1);
    expect(flatLists[0].props.data).toEqual([baseOrder]);
    expect(typeof flatLists[0].props.renderItem).toBe('function');
    renderer.unmount();
  });

  it('renders an empty state when there are no orders', () => {
    const renderer = create(
      React.createElement(OrderList, {
        orders: [],
        isLoading: false,
        isError: false,
        onRetry: () => {},
        onPress: () => {},
      })
    );
    const json = renderer.toJSON();
    const text = JSON.stringify(json);
    expect(text).toContain('No new orders');
    renderer.unmount();
  });

  it('renders a loading state', () => {
    const renderer = create(
      React.createElement(OrderList, {
        orders: [],
        isLoading: true,
        isError: false,
        onRetry: () => {},
        onPress: () => {},
      })
    );
    const flatLists = renderer.root.findAll((node: any) => node.type === FlatList);
    expect(flatLists).toHaveLength(0);
    renderer.unmount();
  });

  it('renders an error state', () => {
    const renderer = create(
      React.createElement(OrderList, {
        orders: [],
        isLoading: false,
        isError: true,
        onRetry: () => {},
        onPress: () => {},
      })
    );
    const json = renderer.toJSON();
    const text = JSON.stringify(json);
    expect(text).toContain('Unable to load orders');
    renderer.unmount();
  });
});
