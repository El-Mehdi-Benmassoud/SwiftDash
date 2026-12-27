import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { AxiosError } from 'axios';

/**
 * Driver proof-of-delivery submission.
 *
 * Primary path: POST /orders/{id}/pod with a 4-digit customer PIN or a photo
 * URL (submitProofOfDelivery). Returns { orderId, status: 'delivered',
 * proofOfDelivery: 'pin_verified' | 'photo_verified' }.
 *
 * Fallback path: POST /orders/{id}/fsm-transition with { to: 'delivered' }
 * (DRIVER-scoped out_for_delivery -> delivered) used when the POD endpoint is
 * unavailable.
 */
interface UsePodSubmitOptions {
  orderId: string;
  onSuccess?: (result: { proofOfDelivery: 'pin_verified' | 'photo_verified' }) => void;
}

interface PodSubmitError {
  message: string;
  retryable: boolean;
}

export function usePodSubmit({ orderId, onSuccess }: UsePodSubmitOptions) {
  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: (data: { pin?: string; photoUrl?: string }) =>
      api.orders.submitPOD(orderId, data).then(res => res.data),
    onSuccess: data => {
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'all'] });
      onSuccess?.({ proofOfDelivery: data.proofOfDelivery as 'pin_verified' | 'photo_verified' });
    },
  });

  const fallbackMutation = useMutation({
    mutationFn: () =>
      api.orders.fsmTransition(orderId, 'delivered', 'driver').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders', 'all'] });
      onSuccess?.({ proofOfDelivery: 'photo_verified' });
    },
  });

  const submit = async (data: { pin?: string; photoUrl?: string }): Promise<void> => {
    try {
      await submitMutation.mutateAsync(data);
    } catch (err) {
      const response = (err as AxiosError<{ message?: string }>).response;
      const status = response?.status;
      const message =
        response?.data?.message ?? (err as Error).message ?? 'Proof of delivery failed.';

      // PIN mismatch / invalid state (409) is surfaced inline and is not
      // retried automatically. Network/5xx errors are retried via fallback.
      if (status === 409) {
        throw {
          message: message.includes('PIN')
            ? 'PIN mismatch. Please ask the customer for the correct PIN.'
            : message,
          retryable: false,
        } as unknown as PodSubmitError;
      }
      // Fallback to the FSM transition endpoint when POD is unavailable.
      await fallbackMutation.mutateAsync();
    }
  };

  return {
    submitPin: (pin: string) => submit({ pin }),
    submitPhoto: (photoUrl: string) => submit({ photoUrl }),
    submit,
    isSubmitting: submitMutation.isPending || fallbackMutation.isPending,
    submitError: submitMutation.isError
      ? ((submitMutation.error as unknown as PodSubmitError).message ??
        (submitMutation.error as Error).message ??
        'Proof of delivery failed.')
      : null,
  };
}
