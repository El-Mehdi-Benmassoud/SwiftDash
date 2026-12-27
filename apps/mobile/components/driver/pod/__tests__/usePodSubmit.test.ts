import { create, act } from 'react-test-renderer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { usePodSubmit } from '../usePodSubmit';

jest.mock('@/lib/api');

const mockSubmitPOD = api.orders.submitPOD as jest.Mock;
const mockFsmTransition = api.orders.fsmTransition as jest.Mock;

const queryClient = new QueryClient();

interface ProbeProps {
  orderId?: string;
  onSuccess?: (proofOfDelivery: string) => void;
}

function Probe({ orderId = 'order-1', onSuccess }: ProbeProps) {
  const { submitPin, submitPhoto, isSubmitting, submitError } = usePodSubmit({
    orderId,
    onSuccess: (result: { proofOfDelivery: string }) => onSuccess?.(result.proofOfDelivery),
  });
  return React.createElement(
    View,
    null,
    React.createElement(Button, {
      title: 'Submit PIN',
      onPress: async () => {
        await submitPin('1234');
      },
      disabled: isSubmitting,
    }),
    React.createElement(Button, {
      title: 'Submit Photo',
      onPress: async () => {
        await submitPhoto('file:///pod/photo.jpg');
      },
      disabled: isSubmitting,
    }),
    submitError && React.createElement('div', { testID: 'error' }, submitError)
  );
}

function renderComponent(ui: React.ReactElement) {
  return create(React.createElement(QueryClientProvider, { client: queryClient }, ui));
}

describe('usePodSubmit', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryClient.clear();
  });

  it('submits a 4-digit PIN via submitPOD', async () => {
    const onSuccess = jest.fn();
    mockSubmitPOD.mockResolvedValue({
      data: { orderId: 'order-1', status: 'delivered', proofOfDelivery: 'pin_verified' },
    });

    const renderer = renderComponent(React.createElement(Probe, { orderId: 'order-1', onSuccess }));
    const btn = renderer.root.findAll(
      (node: any) => node.type === Button && node.props.title === 'Submit PIN'
    )[0];
    await act(async () => {
      await btn.props.onPress();
    });

    expect(mockSubmitPOD).toHaveBeenCalledWith('order-1', { pin: '1234' });
    expect(onSuccess).toHaveBeenCalledWith('pin_verified');
    renderer.unmount();
  });

  it('submits a photo URL via submitPOD', async () => {
    const onSuccess = jest.fn();
    mockSubmitPOD.mockResolvedValue({
      data: { orderId: 'order-1', status: 'delivered', proofOfDelivery: 'photo_verified' },
    });

    const renderer = renderComponent(React.createElement(Probe, { orderId: 'order-1', onSuccess }));
    const btn = renderer.root.findAll(
      (node: any) => node.type === Button && node.props.title === 'Submit Photo'
    )[0];
    await act(async () => {
      await btn.props.onPress();
    });

    expect(mockSubmitPOD).toHaveBeenCalledWith('order-1', { photoUrl: 'file:///pod/photo.jpg' });
    renderer.unmount();
  });

  it('surfaces a PIN mismatch (409) inline and does not fall back', async () => {
    const onSuccess = jest.fn();
    const error = new Error('PIN mismatch');
    (error as any).response = { status: 409, data: { message: 'PIN mismatch' } };
    mockSubmitPOD.mockRejectedValue(error);

    const renderer = renderComponent(React.createElement(Probe, { orderId: 'order-1', onSuccess }));
    const btn = renderer.root.findAll(
      (node: any) => node.type === Button && node.props.title === 'Submit PIN'
    )[0];
    await act(async () => {
      try {
        await btn.props.onPress();
      } catch {
        // Expected: submit() throws the 409 error for the caller to surface.
      }
    });

    expect(mockSubmitPOD).toHaveBeenCalledWith('order-1', { pin: '1234' });
    expect(mockFsmTransition).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    const tree = renderer.toJSON();
    expect(JSON.stringify(tree)).toContain('PIN mismatch');
    renderer.unmount();
  });

  it('falls back to fsm-transition when submitPOD is unavailable', async () => {
    const onSuccess = jest.fn();
    const networkError = new Error('network down');
    (networkError as any).response = { status: 500, data: { message: 'internal error' } };
    mockSubmitPOD.mockRejectedValue(networkError);
    mockFsmTransition.mockResolvedValue({ data: { status: 'delivered' } });

    const renderer = renderComponent(React.createElement(Probe, { orderId: 'order-1', onSuccess }));
    const btn = renderer.root.findAll(
      (node: any) => node.type === Button && node.props.title === 'Submit PIN'
    )[0];
    await act(async () => {
      await btn.props.onPress();
    });

    expect(mockSubmitPOD).toHaveBeenCalledWith('order-1', { pin: '1234' });
    expect(mockFsmTransition).toHaveBeenCalledWith('order-1', 'delivered', 'driver');
    renderer.unmount();
  });
});
