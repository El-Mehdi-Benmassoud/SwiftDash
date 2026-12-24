import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import React, { ReactNode } from 'react';

// Mock expo-router (useRouter) so the screen can render outside a router context.
jest.mock('expo-router', () => ({
  useRouter: jest.fn(() => ({ push: jest.fn(), replace: jest.fn() })),
}));

// Mock the typed API client used by the screen.
jest.mock('@/lib/api', () => ({
  api: {
    restaurants: {
      list: jest.fn(),
    },
  },
}));

import { api } from '@/lib/api';
import DiscoveryHomeScreen from '..';

const mockList = api.restaurants.list as jest.Mock;

const mockRestaurants = [
  {
    id: '1',
    name: 'Bella Pasta',
    cuisine: 'Ethiopian',
    deliveryFee: 3.99,
    minOrder: 15,
    avgPrepMin: 25,
    isOnline: true,
    isActive: true,
  },
  {
    id: '2',
    name: 'Dragon Wok',
    cuisine: 'Thai',
    deliveryFee: 2.99,
    minOrder: 20,
    avgPrepMin: 30,
    isOnline: false,
    isActive: true,
  },
];

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false, staleTime: 0 } },
});

const renderScreen = () => {
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <DiscoveryHomeScreen />
      </QueryClientProvider>
    ),
  };
};

beforeEach(() => {
  queryClient.clear();
  mockList.mockReset();
  mockList.mockResolvedValue({ data: { content: mockRestaurants } } as unknown);
});

describe('DiscoveryHomeScreen', () => {
  it('renders a list of restaurants with name, cuisine, delivery fee, ETA and badge', async () => {
    const { getByText, getAllByText } = renderScreen();

    await waitFor(() => getByText('Bella Pasta'));

    expect(getByText('Bella Pasta')).toBeTruthy();
    expect(getByText('Dragon Wok')).toBeTruthy();
    expect(getByText('$3.99 delivery')).toBeTruthy();
    expect(getByText('$2.99 delivery')).toBeTruthy();
    expect(getByText('25 min')).toBeTruthy();
    expect(getByText('30 min')).toBeTruthy();
    expect(getByText('Online')).toBeTruthy();
    expect(getByText('Offline')).toBeTruthy();
    expect(getAllByText('Online')).toHaveLength(1);
  });

  it('passes cuisine and isOnline filter query params to the API', async () => {
    const { getByText } = renderScreen();

    await waitFor(() => getByText('Bella Pasta'));

    // Initial load: no filters applied.
    expect(mockList).toHaveBeenCalledWith({ cuisine: undefined, isOnline: undefined });

    // Selecting a cuisine chip refetches with the cuisine query param.
    fireEvent.press(getByText('Italian'));
    await waitFor(() =>
      expect(mockList).toHaveBeenLastCalledWith({ cuisine: 'Italian', isOnline: undefined })
    );

    // Toggling "Online only" refetches with isOnline param.
    fireEvent.press(getByText('Online only'));
    await waitFor(() =>
      expect(mockList).toHaveBeenLastCalledWith({ cuisine: 'Italian', isOnline: true })
    );
  });

  it('shows error state and retries on failure', async () => {
    mockList.mockRejectedValue(new Error('Network error'));

    const { getByText } = renderScreen();

    await waitFor(() => getByText('Something went wrong'));
    expect(getByText('Network error')).toBeTruthy();

    fireEvent.press(getByText('Retry'));
    await waitFor(() => expect(mockList).toHaveBeenCalledTimes(2));
  });
});
