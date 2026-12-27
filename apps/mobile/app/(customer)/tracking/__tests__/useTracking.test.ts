import { create, act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { Text, View } from 'react-native';

jest.mock('@/lib/api');
import { api } from '@/lib/api';
const mockApi = api as jest.Mocked<typeof api>;
(mockApi.orders.getStatus as jest.Mock).mockResolvedValue({
  data: { orderId: 'order-1', status: 'created', etaMin: 20 },
});
(mockApi.dispatch.getTracking as jest.Mock).mockResolvedValue({
  data: {
    orderId: 'order-1',
    status: 'created',
    driverLocation: null,
    stale: false,
    etaMin: 20,
  },
});

// Fake WebSocket so the hook can be exercised without a real server.
let instances: any[] = [];
// eslint-disable-next-line @typescript-eslint/no-explicit-any
(global.WebSocket as any) = class {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;
  readyState = 1;
  onopen: ((event: any) => void) | null = null;
  onmessage: ((event: { data: string }) => void) | null = null;
  onclose: ((event: any) => void) | null = null;
  onerror: ((event: any) => void) | null = null;
  send = jest.fn();
  close = jest.fn();
  constructor(public url: string) {
    instances.push(this);
  }
};

import { useTracking } from '../useTracking';

function Probe({ accessToken }: { accessToken: string | null }) {
  const result = useTracking({ orderId: 'order-1', accessToken, driverId: 'driver-1' });
  return React.createElement(
    View,
    null,
    React.createElement(Text, { testID: 'status' }, result.status),
    React.createElement(Text, { testID: 'eta' }, String(result.etaMin ?? '--')),
    React.createElement(Text, { testID: 'stale' }, String(result.driverStale)),
    React.createElement(Text, { testID: 'offline' }, String(result.driverOffline)),
    React.createElement(Text, { testID: 'connected' }, String(result.isConnected))
  );
}

function renderProbe(accessToken: string | null = 'token') {
  const queryClient = new QueryClient();
  let renderer: any;
  act(() => {
    renderer = create(
      React.createElement(
        QueryClientProvider,
        { client: queryClient },
        React.createElement(Probe, { accessToken })
      )
    );
  });
  const ws = instances[instances.length - 1];
  return { renderer, ws };
}

function getText(renderer: any, testID: string) {
  const node = renderer.root.findAll((n: any) => n.props?.testID === testID)[0];
  return node?.props?.children;
}

beforeEach(() => {
  instances = [];
  jest.clearAllMocks();
});

describe('useTracking', () => {
  it('connects when a token is provided', () => {
    renderProbe('token');
    expect(instances).toHaveLength(1);
    expect(instances[0].url).toContain('token=token');
  });

  it('does not connect without a token', () => {
    renderProbe(null);
    expect(instances).toHaveLength(0);
  });

  it('advances the order status on order.status.changed', () => {
    const { renderer, ws } = renderProbe('token');
    act(() => {
      ws.onopen?.(null as any);
    });
    act(() => {
      ws.onmessage?.({
        data: JSON.stringify({
          type: 'order.status.changed',
          payload: { orderId: 'order-1', status: 'out_for_delivery', etaMin: 12, timestamp: 't' },
        }),
      } as any);
    });
    expect(getText(renderer, 'status')).toBe('out_for_delivery');
    expect(getText(renderer, 'eta')).toBe('12');
    expect(getText(renderer, 'connected')).toBe('true');
  });

  it('marks the driver location stale when it is older than the TTL', () => {
    const { renderer, ws } = renderProbe('token');
    act(() => {
      ws.onopen?.(null as any);
    });
    act(() => {
      ws.onmessage?.({
        data: JSON.stringify({
          type: 'driver.location.updated',
          payload: {
            driverUserId: 'driver-1',
            latitude: 37.77,
            longitude: -122.43,
            updatedAt: '2020-01-01T00:00:00Z',
            ttlSeconds: 300,
          },
        }),
      } as any);
    });
    expect(getText(renderer, 'stale')).toBe('true');
    expect(getText(renderer, 'offline')).toBe('false');
  });

  it('sets the offline flag on driver.offline', () => {
    const { renderer, ws } = renderProbe('token');
    act(() => {
      ws.onopen?.(null as any);
    });
    act(() => {
      ws.onmessage?.({
        data: JSON.stringify({
          type: 'driver.offline',
          payload: { driverUserId: 'driver-1', orderId: 'order-1', timestamp: 't' },
        }),
      } as any);
    });
    expect(getText(renderer, 'offline')).toBe('true');
    expect(getText(renderer, 'stale')).toBe('true');
  });
});
