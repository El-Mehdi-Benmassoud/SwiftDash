import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import type { AxiosError } from 'axios';
import type { Order } from '@swiftdash/shared';

export type HandoffEvent = 'arrived_at_merchant' | 'picked_up' | 'out_for_delivery';

export type HandoffTransition = 'picked_up' | 'out_for_delivery' | 'delivered';

interface UseDriverHandoffOptions {
  orderId: string;
  dispatchId: string;
}

/**
 * Driver handoff mutations for the order handoff flow:
 *
 *   arrived_at_merchant -> POST /dispatches/{dispatchId}/events  (recordDispatchEvent, DRIVER only)
 *   picked_up           -> POST /orders/{orderId}/fsm-transition  (DRIVER-scoped FSM)
 *   out_for_delivery    -> POST /orders/{orderId}/fsm-transition  (DRIVER-scoped FSM)
 *   delivered           -> POST /orders/{orderId}/fsm-transition  (DRIVER-scoped FSM)
 *
 * Optimistic updates with rollback: the order detail query is optimistically
 * advanced to the target status and restored to the previous value on error
 * (e.g. HTTP 409 invalid transition). The 409 message is surfaced through
 * `error` so the screen can show it inline.
 */
export function useDriverHandoff({ orderId, dispatchId }: UseDriverHandoffOptions) {
  const queryClient = useQueryClient();
  const driverId = useAuthStore(state => state.user?.id ?? '');

  const transitionMutation = useMutation({
    mutationFn: (to: HandoffTransition) =>
      api.orders.fsmTransition(orderId, to, driverId).then(res => res.data as Order),
    onMutate: async to => {
      await queryClient.cancelQueries({ queryKey: ['orders', 'detail', orderId] });
      const previous = queryClient.getQueryData<Order>(['orders', 'detail', orderId]);
      queryClient.setQueryData<Order>(['orders', 'detail', orderId], old =>
        old ? { ...old, status: to } : undefined
      );
      return { previous };
    },
    onError: (_err, _to, context) => {
      queryClient.setQueryData(['orders', 'detail', orderId], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['orders', 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });

  const recordEventMutation = useMutation({
    mutationFn: (event: HandoffEvent) =>
      api.dispatch.recordEvent(dispatchId, { event }).then(res => res.data),
  });

  const transitionAsync = (to: HandoffTransition) => {
    transitionMutation.reset();
    return transitionMutation.mutateAsync(to);
  };

  const recordEventAsync = (event: HandoffEvent) => {
    recordEventMutation.reset();
    return recordEventMutation.mutateAsync(event);
  };

  const error: string | null = (() => {
    if (transitionMutation.isError) {
      const e = transitionMutation.error as AxiosError<{ message?: string }>;
      return e.response?.data?.message ?? e.message ?? 'Invalid status transition.';
    }
    if (recordEventMutation.isError) {
      const e = recordEventMutation.error as AxiosError<{ message?: string }>;
      return e.response?.data?.message ?? e.message ?? 'Failed to record dispatch event.';
    }
    return null;
  })();

  return {
    transitionAsync,
    recordEventAsync,
    isTransitioning: transitionMutation.isPending,
    isRecording: recordEventMutation.isPending,
    isExecuting: transitionMutation.isPending || recordEventMutation.isPending,
    error,
    isError: transitionMutation.isError || recordEventMutation.isError,
  };
}
