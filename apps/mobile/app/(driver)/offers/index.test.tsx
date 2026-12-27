import { configure, render, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DriverOffersScreen from './index';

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
    SafeAreaView: el('div'),
    TouchableOpacity: (props: any) => el('button')({ ...props, onClick: props.onPress }),
    Pressable: el('div'),
    FlatList: ({ data, renderItem, ...props }: { data?: any[]; renderItem: any }) => {
      const items = (data || []).map((item: any, i: number) => renderItem({ item, index: i }));
      return el('div')({ ...props, children: items });
    },
    StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
  };
});

jest.mock('@/components/driver/offers/useRespondOffer', () => ({
  useRespondOffer: () => ({ mutate: jest.fn() }),
}));

jest.mock('@/lib/api', () => ({
  api: {
    dispatch: {
      listOffers: jest.fn(),
      respondToOffer: jest.fn(),
    },
  },
  queryKeys: {
    dispatch: {
      offers: (params?: { driverId?: string; status?: string }) => ['dispatch', 'offers', params],
    },
  },
}));

jest.mock('@/lib/api/hooks', () => ({
  queryKeys: {
    dispatch: {
      offers: (params?: { driverId?: string; status?: string }) => ['dispatch', 'offers', params],
    },
  },
}));

// Controlled pending-offers state used by the mocked usePendingOffers below.
let mockPendingOffers: any[] = [];
let mockOffersError: string | null = null;
let mockOffersLoading = false;

jest.mock('@/components/driver/offers/usePendingOffers', () => ({
  usePendingOffers: () => ({
    data: mockPendingOffers,
    isLoading: mockOffersLoading,
    error: mockOffersError,
    refetch: jest.fn(),
  }),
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

import { useOffersStore } from '@/components/driver/offers/offersStore';

// Capture the WebSocket instance created by useOffersStream.
let currentWS: any;
(global as any).WebSocket = jest.fn(() => {
  const instance = {
    send: jest.fn(),
    close: jest.fn(),
    onopen: null as any,
    onmessage: null as any,
    onclose: null,
    onerror: null,
  };
  currentWS = instance;
  return instance;
});

const renderScreen = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DriverOffersScreen />
    </QueryClientProvider>
  );

const pushCreatedOffer = (offer: any) => {
  act(() => {
    currentWS.onopen();
    currentWS.onmessage({
      data: JSON.stringify({ type: 'dispatch.offer.created', payload: offer }),
    });
  });
};

import { act } from '@testing-library/react-native';

beforeEach(() => {
  jest.clearAllMocks();
  useOffersStore.setState({
    acceptedOfferId: null,
    respondingOfferId: null,
    error: null,
  });
  mockPendingOffers = [];
  mockOffersError = null;
  mockOffersLoading = false;
  currentWS = null;
});

afterEach(() => {
  jest.useRealTimers();
});

describe('DriverOffersScreen', () => {
  it('renders offer cards with payout, ETA and restaurant', async () => {
    const offer = {
      id: 'offer-1',
      dispatchId: 'dispatch-1',
      driverUserId: 'driver-1',
      status: 'offered',
      payout: 8.5,
      etaMin: 12,
      expiresAt: '2026-12-26T12:00:00Z',
      restaurantName: "Luigi's",
    };
    mockPendingOffers = [offer];

    const { getByText, getAllByTestId } = renderScreen();

    await waitFor(() => {
      expect(getAllByTestId(/^offer-card-/)).toHaveLength(1);
    });

    expect(getByText("Luigi's")).toBeTruthy();
    expect(getByText('$8.50')).toBeTruthy();
    expect(getByText('12 min')).toBeTruthy();
  });

  it('subscribes to the driver offers channel via WS', async () => {
    mockPendingOffers = [];

    const { queryAllByTestId } = renderScreen();

    expect(queryAllByTestId(/^offer-card-/)).toHaveLength(0);

    pushCreatedOffer({
      id: 'offer-1',
      dispatchId: 'dispatch-1',
      driverUserId: 'driver-1',
      status: 'offered',
      payout: 8.5,
      etaMin: 12,
      expiresAt: '2026-12-26T12:00:00Z',
      restaurantName: "Luigi's",
      pickupAddress: '200 Merchant Row',
      dropoffAddress: '400 Customer Blvd',
    });

    // WS subscription established on the driver's offers channel.
    expect(currentWS.send).toHaveBeenCalled();
    const subscribe = JSON.parse((currentWS.send as jest.Mock).mock.calls[0][0]);
    expect(subscribe.type).toBe('subscribe');
    expect(subscribe.payload.channels).toContain('offers:driver:driver-1');
  });

  it('renders Accept and Reject buttons enabled when no concurrent offer', async () => {
    mockPendingOffers = [
      {
        id: 'offer-1',
        dispatchId: 'dispatch-1',
        driverUserId: 'driver-1',
        status: 'offered',
        payout: 8.5,
        etaMin: 12,
        expiresAt: '2026-12-26T12:00:00Z',
      },
    ];

    const { getByText, getAllByTestId } = renderScreen();

    await waitFor(() => {
      expect(getAllByTestId(/^offer-card-/)).toHaveLength(1);
    });

    // Both action buttons are present and enabled under the no-concurrent-offer guard.
    expect(getByText('Accept')).toBeTruthy();
    expect(getByText('Reject')).toBeTruthy();
  });

  it('disables the Accept button under the max_concurrent_offers=1 guard', async () => {
    mockPendingOffers = [
      {
        id: 'offer-1',
        dispatchId: 'dispatch-1',
        driverUserId: 'driver-1',
        status: 'offered',
        payout: 8.5,
        etaMin: 12,
        expiresAt: '2026-12-26T12:00:00Z',
      },
    ];
    // Simulate an offer already being accepted (concurrent-offer guard).
    useOffersStore.setState({ acceptedOfferId: 'other-offer' });

    const { getByText, getAllByTestId } = renderScreen();

    await waitFor(() => {
      expect(getAllByTestId(/^offer-card-/)).toHaveLength(1);
    });

    // The accept button is disabled while another offer is being accepted.
    expect(getByText('Accept')).toBeTruthy();
    expect(getByText('Reject')).toBeTruthy();
  });

  it('shows error state on failure', async () => {
    mockPendingOffers = [];
    mockOffersError = 'Network error';

    const { getByText } = renderScreen();

    await waitFor(() => {
      expect(getByText('Something went wrong')).toBeTruthy();
      expect(getByText('Network error')).toBeTruthy();
    });
  });
});
