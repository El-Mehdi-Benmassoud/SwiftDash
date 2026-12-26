import { useEffect, useRef } from 'react';

/**
 * WebSocket listener for driver POD order status.
 *
 * Subscribes to the `order:{orderId}` channel and routes:
 *  - `order.delivered`  -> order reached delivered state
 *  - `order.completed`  -> trip closed; earnings credit due
 *  - `order.status.changed` with status delivered/completed
 *
 * The access token is passed in by the caller so the hook stays decoupled from
 * the auth store and easy to test in isolation (mirrors
 * useMerchantOrderWebSocket).
 */
interface UseOrderStatusWSOptions {
  accessToken: string | null;
  orderId: string;
  onDelivered?: () => void;
  onCompleted?: (earningsCredit?: number) => void;
}

export function useOrderStatusWS({
  accessToken,
  orderId,
  onDelivered,
  onCompleted,
}: UseOrderStatusWSOptions) {
  // Keep the latest callbacks in a ref so the WebSocket effect doesn't need to
  // re-run when handlers change (mirrors useMerchantOrderWebSocket).
  const handlersRef = useRef<{
    onDelivered?: () => void;
    onCompleted?: (earningsCredit?: number) => void;
  }>({ onDelivered, onCompleted });

  useEffect(() => {
    handlersRef.current = { onDelivered, onCompleted };
  }, [onDelivered, onCompleted]);

  useEffect(() => {
    if (!accessToken) return;

    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    const url = `${wsUrl}?token=${encodeURIComponent(accessToken)}`;
    let ws: WebSocket;

    try {
      ws = new WebSocket(url);
    } catch {
      return;
    }

    ws.onopen = () => {
      // Connected; no-op.
    };

    ws.onmessage = event => {
      try {
        const message = JSON.parse(event.data);
        const payload = message?.payload as { orderId?: string; status?: string } | undefined;
        if (!payload || payload.orderId !== orderId) return;

        const status = payload.status;
        const h = handlersRef.current;

        if (message.type === 'order.delivered' || status === 'delivered') {
          h.onDelivered?.();
        }
        if (message.type === 'order.completed' || status === 'completed') {
          h.onCompleted?.(undefined);
        }
      } catch {
        // Ignore malformed WebSocket messages.
      }
    };

    ws.onclose = () => {
      // Disconnected.
    };

    return () => {
      ws.close(1000, 'Unmount');
    };
  }, [accessToken, orderId]);
}
