import { create, act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';

jest.mock('@/lib/api');

import { api } from '@/lib/api';
import { Button } from '@/components/ui';
import { OrderActions } from '../OrderActions';

const mockFsmTransition = api.orders.fsmTransition as jest.Mock;
const mockCancel = api.orders.cancel as jest.Mock;

const queryClient = new QueryClient();

function renderComponent(ui: React.ReactElement) {
  return create(React.createElement(QueryClientProvider, { client: queryClient }, ui));
}

function findButton(renderer: any, title: string) {
  return renderer.root.findAll(
    (node: any) => node.type === Button && node.props.title === title
  )[0];
}

describe('OrderActions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('accepts a created order (created -> confirmed)', async () => {
    mockFsmTransition.mockResolvedValue({ data: {} });
    const renderer = renderComponent(
      React.createElement(OrderActions, { orderId: 'order-1', status: 'created' })
    );
    const btn = findButton(renderer, 'Accept Order');
    await act(async () => {
      btn.props.onPress();
    });
    expect(mockFsmTransition).toHaveBeenCalledWith('order-1', 'confirmed', 'merchant');
    renderer.unmount();
  });

  it('starts preparing a confirmed order (confirmed -> preparing)', async () => {
    mockFsmTransition.mockResolvedValue({ data: {} });
    const renderer = renderComponent(
      React.createElement(OrderActions, { orderId: 'order-1', status: 'confirmed' })
    );
    const btn = findButton(renderer, 'Start Preparing');
    await act(async () => {
      btn.props.onPress();
    });
    expect(mockFsmTransition).toHaveBeenCalledWith('order-1', 'preparing', 'merchant');
    renderer.unmount();
  });

  it('marks a preparing order ready for pickup (preparing -> ready_for_pickup)', async () => {
    mockFsmTransition.mockResolvedValue({ data: {} });
    const renderer = renderComponent(
      React.createElement(OrderActions, { orderId: 'order-1', status: 'preparing' })
    );
    const btn = findButton(renderer, 'Mark Ready for Pickup');
    await act(async () => {
      btn.props.onPress();
    });
    expect(mockFsmTransition).toHaveBeenCalledWith('order-1', 'ready_for_pickup', 'merchant');
    renderer.unmount();
  });

  it('cancels an order via the cancel endpoint', async () => {
    mockCancel.mockResolvedValue({ data: {} });
    const renderer = renderComponent(
      React.createElement(OrderActions, { orderId: 'order-1', status: 'created' })
    );
    const btn = findButton(renderer, 'Cancel Order');
    await act(async () => {
      btn.props.onPress();
    });
    expect(mockCancel).toHaveBeenCalledWith('order-1', { cancelledBy: 'merchant' });
    renderer.unmount();
  });

  it('shows an inline error when the FSM transition returns 409', async () => {
    const error = new Error('Invalid transition');
    (error as any).response = {
      status: 409,
      data: { message: 'Cannot confirm an already confirmed order' },
    };
    mockFsmTransition.mockRejectedValue(error);
    const renderer = renderComponent(
      React.createElement(OrderActions, { orderId: 'order-1', status: 'confirmed' })
    );
    const btn = findButton(renderer, 'Start Preparing');
    await act(async () => {
      btn.props.onPress();
    });
    const tree = renderer.toJSON();
    const text = JSON.stringify(tree);
    expect(text).toContain('Cannot confirm an already confirmed order');
    renderer.unmount();
  });
});
