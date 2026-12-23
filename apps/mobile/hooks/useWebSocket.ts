import { useEffect, useRef, useCallback, useState } from 'react';
import { useAuthStore } from '@swiftdash/shared/store/auth';

// WebSocket event types
export interface WebSocketMessage<T = unknown> {
  type: string;
  payload: T;
  timestamp: string;
}

export interface OrderStatusUpdate {
  orderId: string;
  status: string;
  driverId?: string;
  estimatedDeliveryTime?: string;
}

export interface DriverLocationUpdate {
  orderId: string;
  driverId: string;
  latitude: number;
  longitude: number;
  heading?: number;
  speedMps?: number;
}

export interface DispatchOfferEvent {
  offerId: string;
  orderId: string;
  driverId: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
}

export interface NotificationEvent {
  id: string;
  title: string;
  body: string;
  type: string;
  data?: Record<string, unknown>;
}

interface UseWebSocketOptions {
  onOrderStatusUpdate?: (update: OrderStatusUpdate) => void;
  onDriverLocationUpdate?: (update: DriverLocationUpdate) => void;
  onDispatchOffer?: (offer: DispatchOfferEvent) => void;
  onNotification?: (notification: NotificationEvent) => void;
  onConnect?: () => void;
  onDisconnect?: (error?: Event) => void;
  onError?: (error: Event) => void;
  reconnectInterval?: number;
  maxReconnectAttempts?: number;
}

/**
 * WebSocket hook for real-time updates.
 * Handles connection lifecycle, authentication, reconnection, and message routing.
 * Uses the access token from Zustand auth store for authentication.
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    onOrderStatusUpdate,
    onDriverLocationUpdate,
    onDispatchOffer,
    onNotification,
    onConnect,
    onDisconnect,
    onError,
    reconnectInterval = 5000,
    maxReconnectAttempts = 10,
  } = options;

  const accessToken = useAuthStore(state => state.accessToken);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [lastError, setLastError] = useState<Event | null>(null);

  const handlersRef = useRef<{
    onOrderStatusUpdate?: (update: OrderStatusUpdate) => void;
    onDriverLocationUpdate?: (update: DriverLocationUpdate) => void;
    onDispatchOffer?: (offer: DispatchOfferEvent) => void;
    onNotification?: (notification: NotificationEvent) => void;
  }>({
    onOrderStatusUpdate,
    onDriverLocationUpdate,
    onDispatchOffer,
    onNotification,
  });

  // Keep handlers up to date
  useEffect(() => {
    handlersRef.current = {
      onOrderStatusUpdate,
      onDriverLocationUpdate,
      onDispatchOffer,
      onNotification,
    };
  }, [onOrderStatusUpdate, onDriverLocationUpdate, onDispatchOffer, onNotification]);

  const connectRef = useRef<() => void>();

  const connect = useCallback(() => {
    if (!accessToken) {
      console.warn('WebSocket: No access token available, skipping connection');
      return;
    }

    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    const url = `${wsUrl}?token=${encodeURIComponent(accessToken)}`;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket: Connected');
        setIsConnected(true);
        setLastError(null);
        reconnectAttemptsRef.current = 0;
        onConnect?.();
      };

      ws.onmessage = event => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);

          switch (message.type) {
            case 'order.status':
              handlersRef.current.onOrderStatusUpdate?.(message.payload as OrderStatusUpdate);
              break;
            case 'driver.location':
              handlersRef.current.onDriverLocationUpdate?.(message.payload as DriverLocationUpdate);
              break;
            case 'dispatch.offer':
              handlersRef.current.onDispatchOffer?.(message.payload as DispatchOfferEvent);
              break;
            case 'notification':
              handlersRef.current.onNotification?.(message.payload as NotificationEvent);
              break;
            case 'ping':
              // Respond to ping with pong
              ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
              break;
            default:
              console.debug('WebSocket: Unknown message type', message.type);
          }
        } catch (error) {
          console.error('WebSocket: Failed to parse message', error);
        }
      };

      ws.onclose = event => {
        console.log('WebSocket: Disconnected', event.code, event.reason);
        setIsConnected(false);
        wsRef.current = null;
        onDisconnect?.(event);

        // Attempt reconnection if not a clean close
        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          console.log(
            `WebSocket: Reconnecting (attempt ${reconnectAttemptsRef.current}/${maxReconnectAttempts})...`
          );
          reconnectTimeoutRef.current = setTimeout(() => {
            connectRef.current?.();
          }, reconnectInterval);
        }
      };

      ws.onerror = event => {
        console.error('WebSocket: Error', event);
        setLastError(event);
        onError?.(event);
      };
    } catch (error) {
      console.error('WebSocket: Failed to create connection', error);
      setLastError(error as Event);
    }
  }, [accessToken, maxReconnectAttempts, onConnect, onDisconnect, onError, reconnectInterval]);

  // Keep connectRef up to date
  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect');
      wsRef.current = null;
    }
    setIsConnected(false);
    reconnectAttemptsRef.current = maxReconnectAttempts; // Prevent reconnection
  }, [maxReconnectAttempts]);

  const send = useCallback((type: string, payload: unknown) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload, timestamp: new Date().toISOString() }));
    } else {
      console.warn('WebSocket: Cannot send, not connected');
    }
  }, []);

  // Connect when token changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (accessToken) {
      setTimeout(() => connect(), 0);
    } else {
      setTimeout(() => disconnect(), 0);
    }

    return () => {
      disconnect();
    };
  }, [accessToken, connect, disconnect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Unmount');
      }
    };
  }, []);

  return {
    isConnected,
    lastError,
    connect,
    disconnect,
    send,
  };
}

/**
 * Specialized hook for order tracking WebSocket.
 * Provides real-time order status and driver location updates.
 */
export function useOrderTrackingWebSocket(orderId: string) {
  const [trackingData, setTrackingData] = useState<{
    status?: string;
    driverId?: string;
    driverLatitude?: number;
    driverLongitude?: number;
    estimatedDeliveryTime?: string;
  } | null>(null);

  const ws = useWebSocket({
    onOrderStatusUpdate: update => {
      if (update.orderId === orderId) {
        setTrackingData(prev => ({
          ...prev,
          status: update.status,
          driverId: update.driverId,
          estimatedDeliveryTime: update.estimatedDeliveryTime,
        }));
      }
    },
    onDriverLocationUpdate: update => {
      if (update.orderId === orderId) {
        setTrackingData(prev => ({
          ...(prev || {}),
          driverLatitude: update.latitude,
          driverLongitude: update.longitude,
        }));
      }
    },
  });

  return {
    ...ws,
    trackingData,
  };
}

/**
 * Specialized hook for driver dispatch offers WebSocket.
 * Provides real-time offer notifications for drivers.
 */
export function useDriverOffersWebSocket() {
  const [offers, setOffers] = useState<DispatchOfferEvent[]>([]);

  const ws = useWebSocket({
    onDispatchOffer: offer => {
      setOffers(prev => [...prev, offer]);
    },
  });

  const clearOffers = useCallback(() => {
    setOffers([]);
  }, []);

  return {
    ...ws,
    offers,
    clearOffers,
  };
}

/**
 * Specialized hook for notifications WebSocket.
 * Provides real-time notification delivery.
 */
export function useNotificationsWebSocket() {
  const [notifications, setNotifications] = useState<NotificationEvent[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const ws = useWebSocket({
    onNotification: notification => {
      setNotifications(prev => [notification, ...prev]);
      setUnreadCount(prev => prev + 1);
    },
  });

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, read: true } : n)));
    setUnreadCount(prev => Math.max(0, prev - 1));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
    setUnreadCount(0);
  }, []);

  return {
    ...ws,
    notifications,
    unreadCount,
    markAsRead,
    clearAll,
  };
}
