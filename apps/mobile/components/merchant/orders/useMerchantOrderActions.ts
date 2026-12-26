import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { AxiosError } from 'axios';

const ACTIONS_QUERY_KEY = ['merchant', 'orders', 'actions'];

/** Error surface for an invalid FSM transition (HTTP 409). */
export interface TransitionError {
  code: string;
  message: string;
}

interface UseMerchantOrderActionsOptions {
  orderId: string;
  onTransitionSuccess?: () => void;
  onCancelSuccess?: () => void;
}

/**
 * Mutations for merchant-scoped Order FSM transitions and cancellation.
 *
 * Merchant-scoped transitions: created -> confirmed -> preparing ->
 * ready_for_pickup. Any invalid transition returns HTTP 409 and is surfaced
 * inline via `transitionError`.
 */
export function useMerchantOrderActions({
  orderId,
  onTransitionSuccess,
  onCancelSuccess,
}: UseMerchantOrderActionsOptions) {
  const queryClient = useQueryClient();

  const transitionMutation = useMutation({
    mutationFn: (to: string) =>
      api.orders.fsmTransition(orderId, to, 'merchant').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['merchant', 'orders', 'inbox'] });
      onTransitionSuccess?.();
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (reason?: string) =>
      api.orders
        .cancel(orderId, { cancelledBy: 'merchant', cancellationReason: reason })
        .then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ACTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['merchant', 'orders', 'inbox'] });
      onCancelSuccess?.();
    },
  });

  const transition = (to: string) => {
    transitionMutation.reset();
    void transitionMutation.mutate(to);
  };

  const cancel = (reason?: string) => {
    cancelMutation.reset();
    void cancelMutation.mutate(reason);
  };

  const transitionError = transitionMutation.isError
    ? ((transitionMutation.error as AxiosError<{ message?: string }>).response?.data?.message ??
      (transitionMutation.error as Error).message ??
      'Invalid order status transition.')
    : null;

  return {
    transition,
    cancel,
    isTransitioning: transitionMutation.isPending,
    isCancelling: cancelMutation.isPending,
    transitionError,
    isTransitionError: transitionMutation.isError,
  };
}
