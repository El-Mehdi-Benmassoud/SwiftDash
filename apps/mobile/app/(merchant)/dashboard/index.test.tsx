import React from 'react';
import { render, fireEvent, waitFor, within } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useWebSocket } from '@/hooks/useWebSocket';
import MerchantDashboardScreen from './index';

jest.mock('@/lib/api', () => ({
  api: {
    restaurants: { get: jest.fn(), setAvailability: jest.fn() },
    orders: { list: jest.fn() },
  },
}));

jest.mock('@/hooks/useWebSocket', () => ({
  useWebSocket: jest.fn(),
}));

const mockApi = api as unknown as {
  restaurants: { get: jest.Mock; setAvailability: jest.Mock };
  orders: { list: jest.Mock };
};

const mockUseWebSocket = useWebSocket as jest.Mock;

let wsHandlers: { onOrderStatusUpdate?: (update: unknown) => void } = {};

const mockRestaurant = {
  id: 'restaurant-1',
  name: 'Burger Palace',
  cuisine: 'Burgers',
  deliveryFee: 3.99,
  minOrder: 15,
  avgPrepMin: 20,
  isOnline: false,
  isActive: true,
  imageUrl: 'https://example.com/burger.jpg',
};

const mockOrders = (statuses: string[]) =>
  statuses.map((status, i) => ({
    id: `order-${i}`,
    status,
    subtotal: 20,
    deliveryFee: 4,
    tax: 2,
    tip: 0,
    total: 26,
    paymentStatus: 'paid',
    items: [],
    createdAt: '2024-01-01T00:00:00Z',
  }));

const renderScreen = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  return render(<MerchantDashboardScreen />, { wrapper });
};

beforeEach(() => {
  jest.clearAllMocks();
  wsHandlers = {};
  mockUseWebSocket.mockImplementation(
    ({ onOrderStatusUpdate }: { onOrderStatusUpdate?: (update: unknown) => void }) => {
      wsHandlers.onOrderStatusUpdate = onOrderStatusUpdate;
      return { isConnected: false, lastError: null };
    },
  );
});

describe('MerchantDashboardScreen', () => {
  describe('restaurant profile and availability toggle', () => {
    it('displays the restaurant profile and offline toggle by default', () => {
      mockApi.restaurants.get.mockResolvedValue({ data: mockRestaurant } as unknown);
      mockApi.orders.list.mockResolvedValue({ data: { content: [] } } as unknown);

      const { getByText, queryByText } = renderScreen();

      expect(getByText('Burger Palace')).toBeTruthy();
      expect(getByText('Offline')).toBeTruthy();
      expect(getByText('Go Online')).toBeTruthy();
      expect(queryByText('Go Offline')).toBeNull();
      expect(mockApi.restaurants.get).toHaveBeenCalledWith('restaurant-1');
    });

    it('toggles to online optimistically and calls setAvailability', () => {
      mockApi.restaurants.get.mockResolvedValue({ data: mockRestaurant } as unknown);
      mockApi.orders.list.mockResolvedValue({ data: { content: [] } } as unknown);
      mockApi.restaurants.setAvailability.mockResolvedValue({ data: {} } as unknown);

      const { getByText, queryByText } = renderScreen();

      fireEvent.press(getByText('Go Online'));

      expect(mockApi.restaurants.setAvailability).toHaveBeenCalledWith('restaurant-1', true);
      expect(getByText('Go Offline')).toBeTruthy();
      expect(queryByText('Go Online')).toBeNull();
    });

    it('rolls back the toggle when setAvailability fails', async () => {
      mockApi.restaurants.get.mockResolvedValue({ data: mockRestaurant } as unknown);
      mockApi.orders.list.mockResolvedValue({ data: { content: [] } } as unknown);
      mockApi.restaurants.setAvailability.mockRejectedValue(new Error('fail'));

      const { getByText, queryByText } = renderScreen();

      fireEvent.press(getByText('Go Online'));
      expect(getByText('Go Offline')).toBeTruthy();

      await waitFor(() => expect(getByText('Go Online')).toBeTruthy());
      expect(queryByText('Go Offline')).toBeNull();
    });
  });

  describe('inbox counts', () => {
    it('displays counts grouped by order status', () => {
      mockApi.restaurants.get.mockResolvedValue({ data: mockRestaurant } as unknown);
      mockApi.orders.list.mockResolvedValue(
        { data: { content: mockOrders(['created', 'created', 'confirmed']) } } as unknown,
      );

      const { getByTestId } = renderScreen();

      expect(within(getByTestId('inbox-count-total')).getByText('3')).toBeTruthy();
      expect(within(getByTestId('inbox-count-created')).getByText('2')).toBeTruthy();
      expect(within(getByTestId('inbox-count-confirmed')).getByText('1')).toBeTruthy();
      expect(mockApi.orders.list).toHaveBeenCalled();
    });
  });

  describe('websocket refresh', () => {
    it('refreshes inbox counts on order.status.changed', async () => {
      mockApi.restaurants.get.mockResolvedValue({ data: mockRestaurant } as unknown);
      mockApi.orders.list
        .mockResolvedValueOnce({ data: { content: mockOrders(['created']) } } as unknown)
        .mockResolvedValueOnce({ data: { content: [] } } as unknown);

      const { getByTestId } = renderScreen();

      expect(within(getByTestId('inbox-count-created')).getByText('1')).toBeTruthy();

      wsHandlers.onOrderStatusUpdate?.({ orderId: 'order-0', status: 'confirmed' });

      await waitFor(() =>
        expect(within(getByTestId('inbox-count-created')).getByText('0')).toBeTruthy(),
      );
      expect(mockApi.orders.list).toHaveBeenCalledTimes(2);
    });
  });
});
