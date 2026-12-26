import { useEffect, useRef, useCallback, useState } from 'react';

/** Wire event type emitted when an order's FSM status changes. */
export interface OrderStatusChanged {
  orderId: string;
  status:
    | 'created'
    | 'confirmed'
    | 'preparing'
    | 'ready_for_pickup'
    | 'picked_up'
    | 'out_for_delivery'
    | 'delivered'
    | 'completed'
    | 'cancelled'
    | 'payment_failed';
  previousStatus?: string;
  timestamp: string;
}

/** Wire event type emitted when a menu item goes in/out of stock. */
export interface OutOfStockItem {
  menuItemId: string;
  restaurantId: string;
  isOutOfStock: boolean;
  timestamp: string;
}

interface WSMessage<T = unknown> {
  type: string;
  payload: T;
  timestamp: string;
}

interface UseMerchantOrderWebSocketOptions {
  accessToken?: string | null;
  onOrderStatusChanged?: (update: OrderStatusChanged) => void;
  onOutOfStockItem?: (update: OutOfStockItem) => void;
}

/**
 * WebSocket hook for the merchant order inbox / detail.
 *
 * Handles the wire event types that the shared `useWebSocket` hook does not
 * route: `order.status.changed` (new orders / status pushes) and
 * `outofstock.item` (item availability confirmations).
 *
 * The access token is passed in by the caller so the hook stays decoupled from
 * the auth store and easy to test in isolation.
 */
export function useMerchantOrderWebSocket({
  accessToken,
  onOrderStatusChanged,
  onOutOfStockItem,
}: UseMerchantOrderWebSocketOptions = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const handlersRef = useRef<UseMerchantOrderWebSocketOptions>({
    accessToken,
    onOrderStatusChanged,
    onOutOfStockItem,
  });

  // Keep the latest callbacks in a ref so the effect doesn't re-run on every
  // render while still invoking the current handlers.
  useEffect(() => {
    handlersRef.current = {
      accessToken,
      onOrderStatusChanged,
      onOutOfStockItem,
    };
  }, [accessToken, onOrderStatusChanged, onOutOfStockItem]);

  const connect = useCallback(() => {
    const token = handlersRef.current.accessToken;
    if (!token) {
      setIsConnected(false);
      return;
    }

    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    const url = `${wsUrl}?token=${encodeURIComponent(token)}`;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
      };

      ws.onmessage = event => {
        try {
          const message: WSMessage = JSON.parse(event.data);

          switch (message.type) {
            case 'order.status.changed':
              handlersRef.current.onOrderStatusChanged?.(message.payload as OrderStatusChanged);
              break;
            case 'outofstock.item':
              handlersRef.current.onOutOfStockItem?.(message.payload as OutOfStockItem);
              break;
            default:
              // Other wire types are handled by dedicated hooks elsewhere.
              break;
          }
        } catch {
          // Malformed message: ignore rather than crash the UI.
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        wsRef.current = null;
      };

      ws.onerror = () => {
        setIsConnected(false);
      };
    } catch {
      setIsConnected(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect');
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  const send = useCallback((type: string, payload: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload, timestamp: new Date().toISOString() }));
    }
  }, []);

  // Connect / disconnect when the token changes.
  useEffect(() => {
    if (handlersRef.current.accessToken) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      if (wsRef.current) {
        wsRef.current.close(1000, 'Unmount');
      }
    };
  }, []);

  return {
    isConnected,
    connect,
    disconnect,
    send,
  };
}
