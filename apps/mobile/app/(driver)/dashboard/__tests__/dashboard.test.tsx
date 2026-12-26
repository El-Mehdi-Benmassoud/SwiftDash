import { StyleSheet } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { api } from '@/lib/api';
import DriverDashboardScreen from '../index';

if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (style: unknown) => unknown }).flatten = (style: unknown) =>
    style;
}

jest.mock('@/lib/api');

configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  },
} as unknown as Record<string, string>);

const baseDriver = {
  id: 'driver-1',
  email: 'jane.doe@example.com',
  firstName: 'Jane',
  lastName: 'Doe',
  phone: '555-0100',
  role: 'DRIVER',
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const renderScreen = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <DriverDashboardScreen />
    </QueryClientProvider>
  );

describe('DriverDashboardScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
    (api.auth.me as jest.Mock).mockResolvedValue({ data: baseDriver });
    (api.dispatch.setAvailability as jest.Mock).mockResolvedValue({
      data: { driverUserId: 'driver-1', isOnline: true },
    });
  });

  it('renders the driver profile and availability toggle once loaded', async () => {
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Jane')).toBeTruthy());
    expect(getByText('jane.doe@example.com')).toBeTruthy();
    expect(getByText('Offline')).toBeTruthy();
    expect(getByText('Go Online')).toBeTruthy();
    expect(api.auth.me).toHaveBeenCalled();
  });

  it('calls setAvailability with the toggled value when the toggle is pressed', async () => {
    const setAvailability = api.dispatch.setAvailability as jest.Mock;
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Jane')).toBeTruthy());
    act(() => {
      fireEvent.press(getByText('Go Online'));
    });
    await waitFor(() => {
      expect(setAvailability).toHaveBeenCalledWith(true);
    });
  });

  it('rolls back the optimistic update when setAvailability fails', async () => {
    const setAvailability = api.dispatch.setAvailability as jest.Mock;
    setAvailability.mockRejectedValue(new Error('down'));
    const setQueryDataSpy = jest.spyOn(queryClient, 'setQueryData');
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Jane')).toBeTruthy());
    act(() => {
      fireEvent.press(getByText('Go Online'));
    });
    await waitFor(() => {
      expect(setAvailability).toHaveBeenCalledWith(true);
    });
    // The failed mutation rolled back the optimistic write to the previous profile.
    expect(setQueryDataSpy).toHaveBeenCalledWith(['driver', 'profile'], baseDriver);
  });

  it('shows an error state when the profile request fails', async () => {
    (api.auth.me as jest.Mock).mockRejectedValue(new Error('down'));
    const { getByText } = renderScreen();
    await waitFor(() => expect(getByText('Something went wrong')).toBeTruthy());
  });
});
