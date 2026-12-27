import { configure, render, waitFor } from '@testing-library/react-native';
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

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

jest.mock('@/lib/api', () => {
  const listOffers = jest.fn().mockResolvedValue({
    data: { content: [], total: 0 },
  });
  return {
    api: {
      dispatch: {
        listOffers,
        respondToOffer: jest.fn(),
      },
    },
    queryKeys: {
      dispatch: {
        offers: (params?: { driverId?: string; status?: string }) => ['dispatch', 'offers', params],
      },
    },
  };
});

// Retrieve the mocks created inside the factory (module mock may be evaluated
// before top-level test variables are initialized).
const mockListOffers: jest.Mock = (jest.requireMock('@/lib/api') as any).api.dispatch.listOffers;

let lastData: any;
jest.mock('@tanstack/react-query', () => {
  const actual = jest.requireActual('@tanstack/react-query');
  return {
    ...actual,
    useQuery: (options: any) => {
      void options.queryFn().then((d: any) => {
        lastData = d;
      });
      return {
        data: undefined,
        isLoading: true,
        error: null,
        refetch: jest.fn(),
      };
    },
    QueryClient: actual.QueryClient,
    QueryClientProvider: actual.QueryClientProvider,
  };
});

import { usePendingOffers } from './usePendingOffers';

const Probe = () => {
  usePendingOffers('driver-1');
  return null;
};

it('calls GET /dispatch/offers with driverId and status=offered', async () => {
  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <Probe />
    </QueryClientProvider>
  );
  await waitFor(() => {
    expect(mockListOffers).toHaveBeenCalledWith({
      driverId: 'driver-1',
      status: 'offered',
    });
  });
});

it('normalizes the PaginatedOffers envelope into a flat DriverOffer[]', async () => {
  const offer = {
    id: 'offer-1',
    dispatchId: 'dispatch-1',
    driverUserId: 'driver-1',
    status: 'offered',
    payout: 8.5,
    etaMin: 12,
    expiresAt: '2026-12-26T12:00:00Z',
  };
  mockListOffers.mockResolvedValue({
    data: { content: [offer], total: 1 },
  });

  const queryClient = new QueryClient();
  render(
    <QueryClientProvider client={queryClient}>
      <Probe />
    </QueryClientProvider>
  );
  await waitFor(() => {
    expect(lastData).toEqual([offer]);
  });
});
