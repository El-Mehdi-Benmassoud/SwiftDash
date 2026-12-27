const REACT_ELEMENT = Symbol.for('react.element');
const el = (tag: string) => (p: any) => ({
  $$typeof: REACT_ELEMENT,
  type: tag,
  props: p,
  key: null,
  ref: null,
});

jest.mock('react-native', () => ({
  View: el('div'),
  Text: el('span'),
  ScrollView: el('div'),
  TouchableOpacity: el('div'),
  Pressable: el('div'),
  TextInput: el('input'),
  Button: el('button'),
  ActivityIndicator: el('div'),
  Alert: { alert: jest.fn() },
  Platform: { OS: 'ios', select: (o: any) => o.ios },
  Dimensions: { get: () => ({ width: 375, height: 812 }) },
  StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
}));

import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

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

jest.mock('@/lib/api', () => ({
  api: {
    orders: {
      get: jest.fn(),
      rate: jest.fn(),
    },
  },
}));

const mockReplace = jest.fn();

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ orderId: 'order-1' }),
  useRouter: () => ({ replace: mockReplace }),
}));

import { api } from '@/lib/api';
import RateOrderScreen from '../[orderId]';

const mockGet = api.orders.get as jest.Mock;
const mockRate = api.orders.rate as jest.Mock;

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <RateOrderScreen />
    </QueryClientProvider>
  );

const deliveredOrder = {
  id: 'order-1',
  status: 'delivered',
  subtotal: 20,
  deliveryFee: 5,
  tax: 2,
  tip: 0,
  total: 27,
  paymentStatus: 'paid',
  items: [{ id: 'i1', menuItemId: 'm1', quantity: 1, unitPrice: 20, notes: '' }],
  createdAt: '2026-12-20T19:00:00Z',
};

describe('RateOrderScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('renders the rating form only after order is delivered', async () => {
    mockGet.mockResolvedValue({ data: deliveredOrder });
    const { getByText, getByTestId } = renderScreen();

    await waitFor(() => expect(getByText('Rate your order')).toBeTruthy());
    await waitFor(() => expect(getByTestId('order-rating-picker')).toBeTruthy());
    await waitFor(() => expect(getByTestId('driver-rating-picker')).toBeTruthy());
    expect(getByTestId('rating-comment')).toBeTruthy();
    expect(getByText('Submit rating')).toBeTruthy();
  });

  it('submits rating with both stars and optional comment', async () => {
    mockGet.mockResolvedValue({ data: deliveredOrder });
    mockRate.mockResolvedValue({ data: { ok: true } });
    const { getByTestId, getAllByTestId, getByText } = renderScreen();

    await waitFor(() => expect(getByText('Rate your order')).toBeTruthy());

    // Select 4 stars for the order picker (index 0) and 5 for the driver picker (index 1).
    const orderStars = getAllByTestId('star-4');
    fireEvent.press(orderStars[0]);
    const driverStars = getAllByTestId('star-5');
    fireEvent.press(driverStars[1]);

    const comment = getByTestId('rating-comment');
    fireEvent.changeText(comment, 'Great service!');

    fireEvent.press(getByText('Submit rating'));

    await waitFor(() => {
      expect(mockRate).toHaveBeenCalledWith('order-1', {
        orderRating: 4,
        driverRating: 5,
        comment: 'Great service!',
      });
    });
  });

  it('shows an error and does not call rate when stars are missing', async () => {
    mockGet.mockResolvedValue({ data: deliveredOrder });
    const { getByText, getByTestId } = renderScreen();

    await waitFor(() => expect(getByText('Rate your order')).toBeTruthy());

    fireEvent.press(getByText('Submit rating'));

    await waitFor(() => {
      expect(mockRate).not.toHaveBeenCalled();
    });
    expect(getByText(/Please rate both/)).toBeTruthy();
    expect(getByTestId('rating-comment')).toBeTruthy();
  });

  it('blocks rating when the order is not delivered/completed', async () => {
    mockGet.mockResolvedValue({ data: { ...deliveredOrder, status: 'out_for_delivery' } });
    const { getByText, queryByText } = renderScreen();

    await waitFor(() => expect(getByText('Rating not available')).toBeTruthy());
    expect(queryByText('Submit rating')).toBeNull();
  });

  it('navigates back to orders after a successful submission', async () => {
    mockGet.mockResolvedValue({ data: deliveredOrder });
    mockRate.mockResolvedValue({ data: { ok: true } });
    const { getByText, getAllByTestId } = renderScreen();

    await waitFor(() => expect(getByText('Rate your order')).toBeTruthy());

    fireEvent.press(getAllByTestId('star-4')[0]);
    fireEvent.press(getAllByTestId('star-5')[1]);
    fireEvent.press(getByText('Submit rating'));

    await waitFor(() => {
      expect(getByText('Rating submitted')).toBeTruthy();
    });

    fireEvent.press(getByText('Back to orders'));

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/(customer)/orders');
    });
  });
});
