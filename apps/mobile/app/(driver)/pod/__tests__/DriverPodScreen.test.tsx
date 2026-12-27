import { create, act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { useOrder } from '@/lib/api/hooks';
import { useAuthStore } from '@/store/auth';
import { capturePhoto } from '@/components/driver/pod/PhotoUpload';
import DriverPodScreen from '../[orderId]';

jest.mock('@/lib/api');
jest.mock('@/lib/api/hooks', () => ({
  useOrder: jest.fn(() => ({ data: { id: 'order-1', status: 'out_for_delivery', total: 25.5 } })),
}));
jest.mock('@/store/auth', () => ({
  useAuthStore: jest.fn(() => ({
    accessToken: 'test-token',
    user: {
      id: 'driver-1',
      email: 'd@x.com',
      firstName: 'D',
      lastName: 'R',
      phone: '+1',
      role: 'DRIVER',
      isActive: true,
      createdAt: 't',
      updatedAt: 't',
    },
  })),
}));
jest.mock('@/components/driver/pod/PhotoUpload', () => ({
  capturePhoto: jest.fn(),
  PhotoUpload: () => null,
}));

jest.mock('expo-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
  useLocalSearchParams: () => ({ orderId: 'order-1' }),
}));

const mockReplace = jest.fn();

const mockSubmitPOD = api.orders.submitPOD as jest.Mock;
const mockFsmTransition = api.orders.fsmTransition as jest.Mock;
const mockUseOrder = useOrder as unknown as jest.Mock;
const mockUseAuthStore = useAuthStore as unknown as jest.Mock;
const mockCapturePhoto = capturePhoto as jest.Mock;

// Fake WebSocket captured by useOrderStatusWS.
const instances: any[] = [];
(global.WebSocket as any) = class {
  static OPEN = 1;
  readyState = 1;
  onopen: any;
  onmessage: any;
  onclose: any;
  onerror: any;
  send = jest.fn();
  close = jest.fn();
  constructor(public url: string) {
    instances.push(this);
  }
};

const queryClient = new QueryClient();

function renderScreen() {
  let renderer: any;
  act(() => {
    renderer = create(
      React.createElement(
        QueryClientProvider,
        { client: queryClient },
        React.createElement(DriverPodScreen)
      )
    );
  });
  return renderer;
}

function findButton(renderer: any, title: string) {
  return renderer.root.findAll(
    (node: any) => node.type === Button && node.props.title === title
  )[0];
}

function findTextInput(renderer: any) {
  return renderer.root.findAll((node: any) => node.type === 'input')[0];
}

describe('DriverPodScreen', () => {
  afterEach(() => {
    instances.forEach((i: any) => i.close());
    instances.length = 0;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
    instances.length = 0;
    mockReplace.mockClear();
    mockUseOrder.mockReturnValue({
      data: { id: 'order-1', status: 'out_for_delivery', total: 25.5 },
    });
    mockUseAuthStore.mockReturnValue({
      accessToken: 'test-token',
      user: {
        id: 'driver-1',
        email: 'd@x.com',
        firstName: 'D',
        lastName: 'R',
        phone: '+1',
        role: 'DRIVER',
        isActive: true,
        createdAt: 't',
        updatedAt: 't',
      },
    });
    mockSubmitPOD.mockResolvedValue({
      data: { orderId: 'order-1', status: 'delivered', proofOfDelivery: 'pin_verified' },
    });
    mockFsmTransition.mockResolvedValue({ data: { status: 'delivered' } });
    mockCapturePhoto.mockResolvedValue('file:///swiftdash/pod/photo.jpg');
  });

  it('renders the PIN entry form by default', () => {
    const renderer = renderScreen();
    expect(findButton(renderer, 'PIN')).toBeTruthy();
    expect(findButton(renderer, 'Photo')).toBeTruthy();
    expect(findTextInput(renderer)).toBeTruthy();
    renderer.unmount();
  });

  it('submits a 4-digit customer PIN via submitPOD', async () => {
    const renderer = renderScreen();
    const input = findTextInput(renderer);
    await act(async () => {
      input.props.onChangeText('1234');
    });
    const btn = findButton(renderer, 'Submit PIN');
    await act(async () => {
      btn.props.onPress();
    });
    expect(mockSubmitPOD).toHaveBeenCalledWith('order-1', { pin: '1234' });
    renderer.unmount();
  });

  it('shows an error when the PIN is incomplete', async () => {
    const renderer = renderScreen();
    const btn = findButton(renderer, 'Submit PIN');
    await act(async () => {
      btn.props.onPress();
    });
    const tree = renderer.toJSON();
    expect(JSON.stringify(tree)).toContain('Please enter all 4 digits');
    renderer.unmount();
  });

  it('shows a PIN mismatch error from a 409 response and does not fall back', async () => {
    const error = new Error('PIN mismatch');
    (error as any).response = { status: 409, data: { message: 'PIN mismatch' } };
    mockSubmitPOD.mockRejectedValue(error);

    const renderer = renderScreen();
    const input = findTextInput(renderer);
    await act(async () => {
      input.props.onChangeText('0000');
    });
    const btn = findButton(renderer, 'Submit PIN');
    await act(async () => {
      btn.props.onPress();
    });
    const tree = renderer.toJSON();
    expect(JSON.stringify(tree)).toContain('PIN mismatch');
    expect(mockFsmTransition).not.toHaveBeenCalled();
    renderer.unmount();
  });

  it('submits a photo via capturePhoto and submitPOD', async () => {
    const renderer = renderScreen();
    const photoBtn = findButton(renderer, 'Photo');
    await act(async () => {
      photoBtn.props.onPress();
    });
    const submitPhotoBtn = findButton(renderer, 'Submit Photo');
    await act(async () => {
      submitPhotoBtn.props.onPress();
    });
    expect(mockCapturePhoto).toHaveBeenCalled();
    expect(mockSubmitPOD).toHaveBeenCalledWith('order-1', {
      photoUrl: 'file:///swiftdash/pod/photo.jpg',
    });
    renderer.unmount();
  });

  it('shows an error when photo capture/upload fails', async () => {
    mockCapturePhoto.mockRejectedValue(new Error('Camera unavailable'));

    const renderer = renderScreen();
    const photoBtn = findButton(renderer, 'Photo');
    await act(async () => {
      photoBtn.props.onPress();
    });
    const submitPhotoBtn = findButton(renderer, 'Submit Photo');
    await act(async () => {
      submitPhotoBtn.props.onPress();
    });
    const tree = renderer.toJSON();
    expect(JSON.stringify(tree)).toContain('Camera unavailable');
    renderer.unmount();
  });

  it('moves to success when the WS reports order.completed with earnings credit', async () => {
    const renderer = renderScreen();
    expect(instances).toHaveLength(1);
    instances[0].onmessage({
      data: JSON.stringify({
        type: 'order.completed',
        payload: { orderId: 'order-1', status: 'completed' },
      }),
    } as any);
    await act(async () => {});
    const tree = renderer.toJSON();
    expect(JSON.stringify(tree)).toContain('Delivered');
    expect(JSON.stringify(tree)).toContain('25.50');
    renderer.unmount();
  });

  it('returns to the merchant flow on customer-unreachable timeout', () => {
    jest.useFakeTimers();
    const renderer = renderScreen();
    jest.advanceTimersByTime(5 * 60 * 1000);
    return act(async () => {
      expect(JSON.stringify(renderer.toJSON())).toContain('Customer unreachable');
      const btn = findButton(renderer, 'Return to merchant flow');
      btn.props.onPress();
      expect(mockReplace).toHaveBeenCalledWith('/(merchant)');
      jest.useRealTimers();
      renderer.unmount();
    });
  });
});
