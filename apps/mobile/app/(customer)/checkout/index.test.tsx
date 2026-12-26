const mockMutateAsync = jest.fn();
// Build React elements without importing React (jest.mock factories cannot
// reference out-of-scope imports). Symbol.for('react.element') is the same
// symbol React uses, so react-test-renderer accepts these elements.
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
  ActivityIndicator: el('div'),
  TouchableOpacity: el('div'),
  Pressable: el('div'),
  TextInput: el('input'),
  Button: el('button'),
  FlatList: el('div'),
  Alert: { alert: jest.fn() },
  Platform: { OS: 'ios', select: (o: any) => o.ios },
  Dimensions: { get: () => ({ width: 375, height: 812 }) },
  StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
}));

import { Alert } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// RNTL auto-detects host component names by requiring react-native, which in
// this setup resolves to the real ESM bundle (View on .default). Bypass detection
// by providing the host component names explicitly (runtime-supported by configure).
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
    cart: {
      checkout: jest.fn(),
      removeItem: jest.fn(),
    },
    admin: {
      validatePromotion: jest.fn(),
    },
  },
}));

jest.mock('@/lib/api/hooks', () => ({
  useCheckout: () => ({
    mutateAsync: mockMutateAsync,
    isPending: false,
  }),
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({ accessToken: null, user: null, isAuthenticated: false, isLoading: false }),
}));

const mockReplace = jest.fn();
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
  useLocalSearchParams: () => ({}),
}));

import { api } from '@/lib/api';
import { useCartStore } from '@/store/cart/cart';
import CheckoutScreen from './index';

const queryClient = new QueryClient();

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <CheckoutScreen />
    </QueryClientProvider>
  );

const setCart = (state: Partial<Parameters<typeof useCartStore.setState>[0]>) => {
  useCartStore.setState(state);
};

const baseCart = {
  items: [{ id: 'item-1', menuItemId: 'menu-1', quantity: 2, unitPrice: 10, notes: '' }],
  subtotal: 20,
  tax: 2,
  tip: 0,
  deliveryFee: 5,
  total: 27,
  itemCount: 2,
  checkoutBlocked: false,
  outOfStockItemIds: [],
  hydrated: true,
  status: 'idle',
  error: null,
};

beforeEach(() => {
  jest.clearAllMocks();
  mockMutateAsync.mockReset();
  queryClient.clear();
  setCart(baseCart);
});

describe('CheckoutScreen', () => {
  it('validates a promo code and applies the discount', async () => {
    (api.admin.validatePromotion as jest.Mock).mockResolvedValue({
      data: { valid: true, discount: 5 },
    });

    const { getByPlaceholderText, getByText, getAllByText } = renderScreen();

    const promoInput = getByPlaceholderText('Promo code');
    fireEvent.changeText(promoInput, 'SAVE10');
    fireEvent.press(getByText('Apply'));

    await waitFor(() => {
      expect(api.admin.validatePromotion).toHaveBeenCalledWith('SAVE10', 27);
    });

    // Discount is shown in both the promo chip and the order total row.
    expect(getAllByText('- $5.00')).toHaveLength(2);
  });

  it('degrades gracefully when promo validation is unavailable', async () => {
    (api.admin.validatePromotion as jest.Mock).mockRejectedValue(new Error('unavailable'));

    const { getByPlaceholderText, getByText, queryByText } = renderScreen();

    const promoInput = getByPlaceholderText('Promo code');
    fireEvent.changeText(promoInput, 'SAVE10');
    fireEvent.press(getByText('Apply'));

    await waitFor(() => {
      // Degraded: promo accepted optimistically even though validation failed.
      expect(queryByText('Invalid promo code')).toBeNull();
    });
  });

  it('places an order and navigates to orders on success', async () => {
    mockMutateAsync.mockResolvedValue({
      data: { id: 'order-1', status: 'created', total: 27 },
    });

    const { getByPlaceholderText, getByText } = renderScreen();

    const addressInput = getByPlaceholderText('e.g. 123 Main St, Apt 4');
    fireEvent.changeText(addressInput, '123 Main St');
    fireEvent.press(getByText('Place Order'));

    await waitFor(() => {
      expect(mockMutateAsync).toHaveBeenCalled();
    });

    const request = mockMutateAsync.mock.calls[0][0];
    expect(request.deliveryAddress).toBe('123 Main St');
    expect(request.paymentMethodId).toBe('pm_card');
    expect(request.tip).toBe(0);
    expect(request.promoCode).toBeUndefined();
    expect(typeof request.idempotencyKey).toBe('string');

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith('/(customer)/orders');
    });
  });

  it('handles 409 conflict with remove/go-to-cart options', async () => {
    mockMutateAsync.mockRejectedValue({
      response: {
        status: 409,
        data: {
          message: 'Out of stock',
          details: { outOfStockItemIds: ['menu-1'] },
        },
      },
    });

    const { getByPlaceholderText, getByText } = renderScreen();
    const alertSpy = Alert.alert as jest.Mock;

    const addressInput = getByPlaceholderText('e.g. 123 Main St, Apt 4');
    fireEvent.changeText(addressInput, '123 Main St');
    fireEvent.press(getByText('Place Order'));

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalled();
    });

    expect(getByText('Out of stock')).toBeTruthy();

    const buttons = alertSpy.mock.calls[0][2];
    const removeButton = buttons.find((b: any) => b.text === 'Remove out-of-stock items');
    removeButton.onPress();
    expect(api.cart.removeItem).toHaveBeenCalledWith('menu-1');
  });

  it('shows retry-payment UI on 402 payment failure', async () => {
    mockMutateAsync.mockRejectedValue({
      response: {
        status: 402,
        data: { message: 'Payment declined', details: { orderId: 'order-1' } },
      },
    });

    const { getByPlaceholderText, getByText } = renderScreen();

    const addressInput = getByPlaceholderText('e.g. 123 Main St, Apt 4');
    fireEvent.changeText(addressInput, '123 Main St');
    fireEvent.press(getByText('Place Order'));

    await waitFor(() => {
      expect(getByText('Payment failed')).toBeTruthy();
    });

    expect(getByText('Retry Payment')).toBeTruthy();
  });
});
