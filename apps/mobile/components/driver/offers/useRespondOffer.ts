import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useOffersStore } from './offersStore';

/**
 * Accept or reject a delivery offer via POST /dispatch/offers/{id}/respond.
 *
 * Enforces the max_concurrent_offers=1 guard through the offers store and
 * refreshes the offers cache on success so stale offers are dismissed.
 */
export function useRespondOffer() {
  const queryClient = useQueryClient();
  const { setAcceptedOfferId, setError, clearError } = useOffersStore();

  return useMutation({
    mutationFn: ({ offerId, response }: { offerId: string; response: 'accept' | 'reject' }) =>
      api.dispatch.respondToOffer(offerId, response).then(res => res.data),

    onMutate: () => {
      clearError();
    },

    onSuccess: (_data, variables) => {
      // Invalidate all offers queries so the server-truth list (with the
      // responded/accepted status) replaces any optimistically pushed cards.
      queryClient.invalidateQueries({ queryKey: ['dispatch', 'offers'] });
      if (variables.response === 'accept') {
        setAcceptedOfferId(variables.offerId);
      }
    },

    onError: error => {
      setError(error instanceof Error ? error.message : 'Failed to respond to offer');
    },
  });
}
