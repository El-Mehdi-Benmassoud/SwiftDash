import { StyleSheet } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// RNTL accessibility queries call StyleSheet.flatten on every styled element.
if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (style: unknown) => unknown }).flatten = (style: unknown) =>
    style;
}

// Bypass RNTL host-component auto-detection (the manual mock does not define Switch).
configure(
  {
    hostComponentNames: {
      text: 'span',
      textInput: 'input',
      image: 'img',
      switch: 'input',
      scrollView: 'div',
      modal: 'div',
    },
  } as unknown as Record<string, string>
);

jest.mock('@/lib/api/client', () => ({
  apiClient: { get: jest.fn() },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: jest.fn(),
}));

jest.mock('@/hooks/useWebSocket', () => ({
  useWebSocket: jest.fn(),
}));

import { apiClient } from '@/lib/api/client';
import { useAuthStore } from '@/store/auth';
import { useWebSocket } from '@/hooks/useWebSocket';
import DriverEarningsScreen from '../index';

const mockUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockUseWebSocket = useWebSocket as unknown as jest.Mock;
const mockApiGet = apiClient.get as jest.Mock;

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const mockUser = {
  id: 'driver-1',
  email: 'driver@example.com',
  firstName: 'John',
  lastName: 'Doe',
  phone: '+1234567890',
  role: 'DRIVER' as const,
  isActive: true,
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: '2026-12-01T00:00:00Z',
};

const baseEarnings = {
  driverUserId: 'driver-1',
  totalPaid: 342.5,
  daily: [
    { date: '2026-12-21', trips: 4, earned: 34.0 },
    { date: '2026-12-20', trips: 3, earned: 25.5 },
  ],
  weekly: [{ week: '2026-W51', trips: 22, earned: 187.0 }],
};

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <DriverEarningsScreen />
    </QueryClientProvider>
  );

beforeEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
  mockUseAuthStore.mockImplementation(selector =>
    selector({ user: mockUser, accessToken: 'token', isAuthenticated: true })
  );
  mockApiGet.mockResolvedValue({ data: baseEarnings });
});

describe('DriverEarningsScreen', () => {
  it('renders the earnings summary once loaded', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('$342.50')).toBeTruthy());
    await waitFor(() => expect(getByText('2026-12-21')).toBeTruthy());
    await waitFor(() => expect(getByText('2026-W51')).toBeTruthy());
    expect(mockApiGet).toHaveBeenCalledWith('/drivers/driver-1/earnings');
  });

  it('shows an empty state when there are no trips', async () => {
    mockApiGet.mockResolvedValue({
      data: { ...baseEarnings, totalPaid: 0, daily: [], weekly: [] },
    });
    const { getByText } = renderScreen();
    await waitFor(() =>
      expect(getByText('No trips yet. Complete deliveries to start earning.')).toBeTruthy()
    );
  });

  it('shows a loading state while fetching', async () => {
    let resolve!: (value: unknown) => void;
    const pending = new Promise(resolveFn => {
      resolve = resolveFn;
    });
    mockApiGet.mockReturnValue(pending as never);
    const { queryByText, getByText } = renderScreen();
    expect(queryByText('$342.50')).toBeNull();
    resolve({ data: baseEarnings });
    await waitFor(() => expect(getByText('$342.50')).toBeTruthy());
  });

  it('shows an error state with retry when the request fails', async () => {
    mockApiGet.mockRejectedValue(new Error('down'));
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Something went wrong')).toBeTruthy());
    fireEvent.press(getByText('Retry'));
    await waitFor(() => expect(mockApiGet).toHaveBeenCalledTimes(2));
  });

  it('refreshes earnings when a WS order.status.changed delivered event arrives', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('$342.50')).toBeTruthy());
    expect(mockApiGet).toHaveBeenCalledTimes(1);

    const wsOptions = mockUseWebSocket.mock.calls[0][0];
    expect(wsOptions).toHaveProperty('onOrderStatusUpdate');

    // A non-delivered status does not trigger a refresh.
    wsOptions.onOrderStatusUpdate({ orderId: 'order-1', status: 'out_for_delivery' });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(mockApiGet).toHaveBeenCalledTimes(1);

    // A delivered status triggers a refresh.
    wsOptions.onOrderStatusUpdate({ orderId: 'order-1', status: 'delivered' });
    await waitFor(() => expect(mockApiGet).toHaveBeenCalledTimes(2));
  });
});
