import { useEffect, useRef, useCallback } from 'react';
import { useAuthStore } from '@/store/auth';
import { Channels } from '@swiftdash/shared';
import type { DriverOffer } from './types';

const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';

interface DispatchOfferCreatedPayload {
  offerId: string;
  dispatchId: string;
  driverUserId: string;
  status: 'offered';
  payout: number;
  etaMin: number;
  expiresAt: string;
  restaurantName: string;
  pickupAddress: string;
  dropoffAddress: string;
}

interface OfferIdPayload {
  offerId: string;
}

/**
 * WebSocket stream for driver delivery offers.
 *
 * Subscribes to the `offers:driver:{driverId}` channel and routes:
 *  - dispatch.offer.created   -> onOfferCreated (push a new offer card)
 *  - dispatch.offer.expired   -> onOfferExpired   (dismiss a stale offer)
 *  - dispatch.offer.responded -> onOfferResponded (dismiss after accept/reject)
 */
export function useOffersStream({
  driverId,
  onOfferCreated,
  onOfferExpired,
  onOfferResponded,
}: {
  driverId: string;
  onOfferCreated: (offer: DriverOffer) => void;
  onOfferExpired: (offerId: string) => void;
  onOfferResponded: (offerId: string) => void;
}) {
  const accessToken = useAuthStore(state => state.accessToken);
  const wsRef = useRef<WebSocket | null>(null);
  const cbRef = useRef<{
    onOfferCreated: (offer: DriverOffer) => void;
    onOfferExpired: (offerId: string) => void;
    onOfferResponded: (offerId: string) => void;
  }>({ onOfferCreated, onOfferExpired, onOfferResponded });

  useEffect(() => {
    cbRef.current = { onOfferCreated, onOfferExpired, onOfferResponded };
  }, [onOfferCreated, onOfferExpired, onOfferResponded]);

  const connect = useCallback(() => {
    if (!accessToken) {
      return;
    }
    const ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(accessToken)}`);
    wsRef.current = ws;

    ws.onopen = () => {
      ws.send(
        JSON.stringify({
          type: 'subscribe',
          payload: { channels: [Channels.offers(driverId)], authToken: accessToken },
          timestamp: new Date().toISOString(),
        })
      );
    };

    ws.onmessage = event => {
      try {
        const message = JSON.parse(event.data) as { type: string; payload: unknown };
        switch (message.type) {
          case 'dispatch.offer.created': {
            const o = message.payload as DispatchOfferCreatedPayload;
            cbRef.current.onOfferCreated({
              id: o.offerId,
              dispatchId: o.dispatchId,
              driverUserId: o.driverUserId,
              status: o.status,
              payout: o.payout,
              etaMin: o.etaMin,
              expiresAt: o.expiresAt,
              restaurantName: o.restaurantName,
              pickupAddress: o.pickupAddress,
              dropoffAddress: o.dropoffAddress,
            });
            break;
          }
          case 'dispatch.offer.expired': {
            cbRef.current.onOfferExpired((message.payload as OfferIdPayload).offerId);
            break;
          }
          case 'dispatch.offer.responded': {
            cbRef.current.onOfferResponded((message.payload as OfferIdPayload).offerId);
            break;
          }
          default:
            break;
        }
      } catch {
        // Ignore malformed WS messages.
      }
    };

    ws.onclose = () => {
      wsRef.current = null;
    };
  }, [accessToken, driverId]);

  useEffect(() => {
    if (!accessToken) {
      return undefined;
    }
    connect();
    return () => {
      wsRef.current?.close(1000, 'Unmount');
      wsRef.current = null;
    };
  }, [connect, accessToken]);
}
