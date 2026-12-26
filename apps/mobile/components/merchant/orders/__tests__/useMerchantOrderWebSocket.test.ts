import { create, act } from 'react-test-renderer';
import { Text, View } from 'react-native';
import React from 'react';
import { useMerchantOrderWebSocket } from '../useMerchantOrderWebSocket';

// Fake WebSocket so the hook can be exercised without a real server.
let instances: any[] = [];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global.WebSocket as any) = class {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  readyState = 1; // WebSocket.OPEN
  onopen: ((event: Event) => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: Event) => void) | null = null;
  onerror: ((event: Event) => void) | null = null;
  send = jest.fn();
  close = jest.fn();
  constructor(public url: string) {
    instances.push(this);
  }
};

function Probe({
  token,
  onOrderStatusChanged,
  onOutOfStockItem,
}: {
  token?: string;
  onOrderStatusChanged?: (u: any) => void;
  onOutOfStockItem?: (u: any) => void;
}) {
  const { isConnected } = useMerchantOrderWebSocket({
    accessToken: token,
    onOrderStatusChanged,
    onOutOfStockItem,
  });
  return React.createElement(
    View,
    null,
    React.createElement(Text, { testID: 'connected' }, isConnected ? 'connected' : 'disconnected')
  );
}

function renderProbe(props: {
  token?: string;
  onOrderStatusChanged?: (u: any) => void;
  onOutOfStockItem?: (u: any) => void;
}) {
  let renderer: any;
  act(() => {
    renderer = create(React.createElement(Probe, props));
  });
  return renderer;
}

describe('useMerchantOrderWebSocket', () => {
  beforeEach(() => {
    instances = [];
    jest.clearAllMocks();
  });

  it('connects when a token is provided', () => {
    const renderer = renderProbe({ token: 'token' });
    expect(instances).toHaveLength(1);
    expect(instances[0].url).toContain('token=token');
    renderer.unmount();
  });

  it('does not connect without a token', () => {
    renderProbe({ token: undefined });
    expect(instances).toHaveLength(0);
  });

  it('routes order.status.changed to the callback', () => {
    const onOrderStatusChanged = jest.fn();
    const renderer = renderProbe({ token: 'token', onOrderStatusChanged });
    const ws = instances[0];
    ws.onopen?.(null as any);
    ws.onmessage?.({
      data: JSON.stringify({
        type: 'order.status.changed',
        payload: { orderId: 'o1', status: 'confirmed', timestamp: 't' },
      }),
    } as any);
    expect(onOrderStatusChanged).toHaveBeenCalledWith({
      orderId: 'o1',
      status: 'confirmed',
      timestamp: 't',
    });
    renderer.unmount();
  });

  it('routes outofstock.item to the callback', () => {
    const onOutOfStockItem = jest.fn();
    const renderer = renderProbe({ token: 'token', onOutOfStockItem });
    const ws = instances[0];
    ws.onopen?.(null as any);
    ws.onmessage?.({
      data: JSON.stringify({
        type: 'outofstock.item',
        payload: { menuItemId: 'm1', restaurantId: 'r1', isOutOfStock: true, timestamp: 't' },
      }),
    } as any);
    expect(onOutOfStockItem).toHaveBeenCalledWith({
      menuItemId: 'm1',
      restaurantId: 'r1',
      isOutOfStock: true,
      timestamp: 't',
    });
    renderer.unmount();
  });

  it('ignores unknown message types without crashing', () => {
    const onOrderStatusChanged = jest.fn();
    const renderer = renderProbe({ token: 'token', onOrderStatusChanged });
    const ws = instances[0];
    expect(() => {
      ws.onmessage?.({ data: JSON.stringify({ type: 'driver.location', payload: {} }) } as any);
    }).not.toThrow();
    expect(onOrderStatusChanged).not.toHaveBeenCalled();
    renderer.unmount();
  });
});
