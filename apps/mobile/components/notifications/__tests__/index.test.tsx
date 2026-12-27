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
    notifications: {
      list: jest.fn(),
      markRead: jest.fn(),
      getPreferences: jest.fn(),
      updatePreferences: jest.fn(),
    },
  },
}));

import { api } from '@/lib/api';
import { NotificationList } from '../NotificationList';

const mockList = api.notifications.list as jest.Mock;
const mockMarkRead = api.notifications.markRead as jest.Mock;

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const baseNotifications = [
  {
    id: 'n-1',
    userId: 'user-1',
    type: 'delivered',
    title: 'Order delivered',
    body: 'Your order has been delivered.',
    isRead: false,
    createdAt: '2026-12-20T19:00:00Z',
  },
  {
    id: 'n-2',
    userId: 'user-1',
    type: 'order_confirmed',
    title: 'Order confirmed',
    body: 'Your order is being prepared.',
    isRead: true,
    createdAt: '2026-12-20T18:00:00Z',
  },
];

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <NotificationList />
    </QueryClientProvider>
  );

jest.mock('@/hooks/useWebSocket', () => ({
  useNotificationsWebSocket: () => ({ notifications: [], unreadCount: 0 }),
}));

describe('NotificationList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('fetches and lists notifications for the current user', async () => {
    mockList.mockResolvedValue({ data: { content: baseNotifications, total: 2 } });
    const { getByText } = renderScreen();

    await waitFor(() => expect(mockList).toHaveBeenCalledWith(undefined));
    await waitFor(() => expect(getByText('Order delivered')).toBeTruthy());
    await waitFor(() => expect(getByText('Order confirmed')).toBeTruthy());
    await waitFor(() => expect(getByText('1 unread')).toBeTruthy());
  });

  it('marks a notification as read when tapped', async () => {
    mockList.mockResolvedValue({ data: { content: baseNotifications, total: 2 } });
    mockMarkRead.mockResolvedValue({ data: { ...baseNotifications[0], isRead: true } });
    const { getByText } = renderScreen();

    await waitFor(() => expect(getByText('Order delivered')).toBeTruthy());

    // Tap the unread notification item.
    fireEvent.press(getByText('Order delivered'));

    await waitFor(() => {
      expect(mockMarkRead).toHaveBeenCalledWith('n-1');
    });
  });

  it('shows empty state when there are no notifications', async () => {
    mockList.mockResolvedValue({ data: { content: [], total: 0 } });
    const { getByText } = renderScreen();

    await waitFor(() => expect(getByText('No notifications yet')).toBeTruthy());
  });

  it('shows error state when the list request fails', async () => {
    mockList.mockRejectedValue(new Error('down'));
    const { getByText } = renderScreen();

    await waitFor(() =>
      expect(getByText('Failed to load notifications. Please try again.')).toBeTruthy()
    );
  });
});
