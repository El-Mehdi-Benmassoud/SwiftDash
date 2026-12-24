// react-native ships TypeScript `as` casts in its .js sources, which this
// project's babel preset does not strip for plain .js files. Mock react-native
// so the real source is never transformed/loaded in tests.
jest.mock('react-native', () => {
  const React = require('react');

  const forward = (name) =>
    React.forwardRef((props, ref) => {
      const { children, ...rest } = props;
      return React.createElement(
        'div',
        { ...rest, ref, 'data-component': name },
        children
      );
    });

  const View = forward('View');
  const Text = forward('Text');
  const FlatList = forward('FlatList');
  const RefreshControl = forward('RefreshControl');
  const ScrollView = forward('ScrollView');
  const TextInput = forward('TextInput');
  const TouchableOpacity = forward('TouchableOpacity');
  const ActivityIndicator = forward('ActivityIndicator');

  View.displayName = 'View';
  Text.displayName = 'Text';
  FlatList.displayName = 'FlatList';
  RefreshControl.displayName = 'RefreshControl';
  ScrollView.displayName = 'ScrollView';
  TextInput.displayName = 'TextInput';
  TouchableOpacity.displayName = 'TouchableOpacity';
  ActivityIndicator.displayName = 'ActivityIndicator';

  const StyleSheet = {
    create: (obj) => obj,
    flatten: (obj) => obj,
    hairlineWidth: 1,
    absoluteFillObject: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  };

  return {
    View,
    Text,
    FlatList,
    RefreshControl,
    ScrollView,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
    StyleSheet,
  };
});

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

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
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
