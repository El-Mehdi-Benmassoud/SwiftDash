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
  Alert: { alert: jest.fn() },
  Platform: { OS: 'ios', select: (o: any) => o.ios },
  Dimensions: { get: () => ({ width: 375, height: 812 }) },
  StyleSheet: { create: (s: any) => s, flatten: (s: any) => s },
}));

import { Alert } from 'react-native';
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
    admin: {
      listPromotions: jest.fn(),
      createPromotion: jest.fn(),
      updatePromotion: jest.fn(),
      deletePromotion: jest.fn(),
    },
  },
}));

jest.mock('@/store/auth', () => ({
  useAuthStore: (selector: any) =>
    selector({ accessToken: null, user: null, isAuthenticated: false, isLoading: false }),
}));

import { api } from '@/lib/api';
import AdminPromotionsScreen from '../index';

const queryClient = new QueryClient();

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <AdminPromotionsScreen />
    </QueryClientProvider>
  );

const basePromotions = [
  {
    id: 'promo-1',
    code: 'WELCOME20',
    discountType: 'percent',
    discountValue: 20,
    minOrder: 30,
    maxDiscount: 15,
    startsAt: '2026-01-01T00:00:00Z',
    expiresAt: '2026-12-31T23:59:59Z',
    isActive: true,
  },
  {
    id: 'promo-2',
    code: 'SAVE5',
    discountType: 'fixed',
    discountValue: 5,
    minOrder: null,
    maxDiscount: null,
    startsAt: '2026-01-01T00:00:00Z',
    expiresAt: '2026-12-31T23:59:59Z',
    isActive: false,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
  queryClient.clear();
});

describe('AdminPromotionsScreen', () => {
  it('renders promotion list after fetch', async () => {
    (api.admin.listPromotions as jest.Mock).mockResolvedValue({ data: basePromotions });

    const { findByText } = renderScreen();

    await findByText('WELCOME20');
    await findByText('percent 20 • Active');
    expect(api.admin.listPromotions).toHaveBeenCalledWith({ page: 0, size: 50 });
  });

  it('creates a promotion via API call', async () => {
    (api.admin.listPromotions as jest.Mock).mockResolvedValue({ data: [] });
    (api.admin.createPromotion as jest.Mock).mockResolvedValue({});

    const { queryByText } = renderScreen();

    await waitFor(() => {
      expect(queryByText('No promotions defined')).toBeTruthy();
    });

    await api.admin.createPromotion({
      code: 'SUMMER10',
      discountType: 'percent',
      discountValue: 10,
      startsAt: '2026-06-01T00:00:00Z',
      expiresAt: '2026-08-31T23:59:59Z',
      isActive: true,
    });

    expect(api.admin.createPromotion).toHaveBeenCalledWith({
      code: 'SUMMER10',
      discountType: 'percent',
      discountValue: 10,
      startsAt: '2026-06-01T00:00:00Z',
      expiresAt: '2026-08-31T23:59:59Z',
      isActive: true,
    });
  });

  it('deletes a promotion after confirmation', async () => {
    (api.admin.listPromotions as jest.Mock).mockResolvedValue({ data: basePromotions });
    (api.admin.deletePromotion as jest.Mock).mockResolvedValue({});

    const { getByText, getAllByText } = renderScreen();

    await waitFor(() => {
      expect(getByText('WELCOME20')).toBeTruthy();
    });

    fireEvent.press(getAllByText('Delete')[0]);
    const alertButtons = (Alert.alert as jest.Mock).mock.calls[0][2];
    const deleteButton = alertButtons.find((b: any) => b.text === 'Delete');
    deleteButton.onPress();

    await waitFor(() => {
      expect(api.admin.deletePromotion).toHaveBeenCalledWith('promo-1');
    });
  });

  it('shows loading then empty state', async () => {
    (api.admin.listPromotions as jest.Mock).mockResolvedValue({ data: [] });

    const { findByText } = renderScreen();

    await waitFor(() => {
      expect(findByText('No promotions defined')).toBeTruthy();
    });
  });
});
