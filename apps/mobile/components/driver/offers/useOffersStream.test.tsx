import { configure, renderHook, act } from '@testing-library/react-native';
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

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) => selector({ accessToken: 'test-token' }),
}));

// Capture WebSocket instances created by useOffersStream.
let instances: any[] = [];
(global as any).WebSocket = jest.fn(() => {
  const instance: any = {
    send: jest.fn(),
    close: jest.fn(),
    onopen: null,
    onmessage: null,
    onclose: null,
    onerror: null,
  };
  instances.push(instance);
  return instance;
});

import { useOffersStream } from './useOffersStream';

const driverId = 'driver-1';

beforeEach(() => {
  instances = [];
});

afterEach(() => {
  jest.useRealTimers();
});

it('subscribes to the driver offers channel on connect', () => {
  const onOfferCreated = jest.fn();
  const onOfferExpired = jest.fn();
  const onOfferResponded = jest.fn();

  renderHook(
    () =>
      useOffersStream({
        driverId,
        onOfferCreated,
        onOfferExpired,
        onOfferResponded,
      }),
    { initialProps: { driverId, onOfferCreated, onOfferExpired, onOfferResponded } }
  );

  const ws = instances[instances.length - 1];
  expect(ws.onopen).toBeDefined();
  act(() => {
    ws.onopen();
  });
  expect(ws.send).toHaveBeenCalled();
  const subscribe = JSON.parse(ws.send.mock.calls[0][0]);
  expect(subscribe.type).toBe('subscribe');
  expect(subscribe.payload.channels).toContain('offers:driver:driver-1');
  expect(subscribe.payload.authToken).toBe('test-token');
});

it('routes dispatch.offer.created to onOfferCreated', () => {
  const onOfferCreated = jest.fn();
  const onOfferExpired = jest.fn();
  const onOfferResponded = jest.fn();

  renderHook(
    () =>
      useOffersStream({
        driverId,
        onOfferCreated,
        onOfferExpired,
        onOfferResponded,
      }),
    { initialProps: { driverId, onOfferCreated, onOfferExpired, onOfferResponded } }
  );

  const ws = instances[instances.length - 1];
  act(() => {
    ws.onopen();
    ws.onmessage({
      data: JSON.stringify({
        type: 'dispatch.offer.created',
        payload: {
          offerId: 'offer-1',
          dispatchId: 'dispatch-1',
          driverUserId: 'driver-1',
          status: 'offered',
          payout: 8.5,
          etaMin: 12,
          expiresAt: '2026-12-26T12:00:00Z',
          restaurantName: "Luigi's",
          pickupAddress: '200 Merchant Row',
          dropoffAddress: '400 Customer Blvd',
        },
      }),
    });
  });

  expect(onOfferCreated).toHaveBeenCalledWith(
    expect.objectContaining({
      id: 'offer-1',
      payout: 8.5,
      etaMin: 12,
      restaurantName: "Luigi's",
    })
  );
  expect(onOfferExpired).not.toHaveBeenCalled();
  expect(onOfferResponded).not.toHaveBeenCalled();
});

it('routes dispatch.offer.expired to onOfferExpired', () => {
  const onOfferCreated = jest.fn();
  const onOfferExpired = jest.fn();
  const onOfferResponded = jest.fn();

  renderHook(
    () =>
      useOffersStream({
        driverId,
        onOfferCreated,
        onOfferExpired,
        onOfferResponded,
      }),
    { initialProps: { driverId, onOfferCreated, onOfferExpired, onOfferResponded } }
  );

  const ws = instances[instances.length - 1];
  act(() => {
    ws.onopen();
    ws.onmessage({
      data: JSON.stringify({
        type: 'dispatch.offer.expired',
        payload: { offerId: 'offer-1' },
      }),
    });
  });

  expect(onOfferExpired).toHaveBeenCalledWith('offer-1');
});

it('routes dispatch.offer.responded to onOfferResponded', () => {
  const onOfferCreated = jest.fn();
  const onOfferExpired = jest.fn();
  const onOfferResponded = jest.fn();

  renderHook(
    () =>
      useOffersStream({
        driverId,
        onOfferCreated,
        onOfferExpired,
        onOfferResponded,
      }),
    { initialProps: { driverId, onOfferCreated, onOfferExpired, onOfferResponded } }
  );

  const ws = instances[instances.length - 1];
  act(() => {
    ws.onopen();
    ws.onmessage({
      data: JSON.stringify({
        type: 'dispatch.offer.responded',
        payload: { offerId: 'offer-1' },
      }),
    });
  });

  expect(onOfferResponded).toHaveBeenCalledWith('offer-1');
});
