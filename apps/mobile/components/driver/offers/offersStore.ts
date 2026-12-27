import { create } from 'zustand';

/**
 * Zustand store for the driver offer screen.
 *
 * Enforces the max_concurrent_offers=1 guard: a driver may only have one
 * offer in the accept/reject flow at a time. While an offer is being
 * responded to (or has been accepted), additional accepts are disabled.
 */
interface OffersState {
  acceptedOfferId: string | null;
  respondingOfferId: string | null;
  error: string | null;
  setAcceptedOfferId: (id: string | null) => void;
  setRespondingOffer: (id: string | null) => void;
  setError: (message: string | null) => void;
  clearError: () => void;
  /** true when no offer is currently in a terminal/accept flow */
  canAccept: () => boolean;
}

export const useOffersStore = create<OffersState>((set, get) => ({
  acceptedOfferId: null,
  respondingOfferId: null,
  error: null,

  setAcceptedOfferId: id => set({ acceptedOfferId: id }),

  setRespondingOffer: id => set({ respondingOfferId: id }),

  setError: message => set({ error: message }),

  clearError: () => set({ error: null }),

  canAccept: () => get().acceptedOfferId === null,
}));
