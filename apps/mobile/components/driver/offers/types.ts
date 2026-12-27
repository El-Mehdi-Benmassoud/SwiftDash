/**
 * Driver delivery offer domain type.
 *
 * Combines the REST Offer (PaginatedOffers.content) with the richer
 * dispatch.offer.created WebSocket payload (restaurant name, addresses).
 */
export interface DriverOffer {
  id: string;
  dispatchId: string;
  driverUserId: string;
  status: 'offered' | 'accepted' | 'rejected' | 'expired';
  payout: number;
  etaMin: number;
  expiresAt: string;
  respondedAt?: string | null;
  restaurantName?: string;
  pickupAddress?: string;
  dropoffAddress?: string;
}

export interface OfferRespondResult {
  id: string;
  status: 'accepted' | 'rejected';
  payout: number;
  etaMin: number;
}
