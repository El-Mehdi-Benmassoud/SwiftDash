import { Channels } from '@swiftdash/shared';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';

export interface DriverLocation {
  driverUserId: string;
  latitude: number;
  longitude: number;
  accuracyM?: number;
  heading?: number;
  speedMps?: number;
  updatedAt: string;
  ttlSeconds: number;
}

export interface TrackingState {
  orderId: string;
  status: string;
  driverLocation: DriverLocation;
  stale: boolean;
  etaMin?: number;
}

interface UseTrackingOptions {
  orderId: string;
  accessToken: string | null;
  driverId?: string | null;
}

interface UseTrackingResult {
  status: string;
  etaMin: number | null;
  driverLocation: DriverLocation | null;
  driverStale: boolean;
  driverOffline: boolean;
  isConnected: boolean;
  reconnect: () => void;
}

const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
const RECONNECT_INTERVAL = 5000;
const MAX_RECONNECT_ATTEMPTS = 10;

/** A location is stale once it is older than its advertised TTL. */
function isStale(location: DriverLocation | null): boolean {
  if (!location) {
    return false;
  }
  const updated = new Date(location.updatedAt).getTime();
  return Number.isNaN(updated) ? false : Date.now() - updated > location.ttlSeconds * 1000;
}

export function useTracking({
  orderId,
  accessToken,
  driverId,
}: UseTrackingOptions): UseTrackingResult {
  const [status, setStatus] = useState<string>('');
  const [etaMin, setEtaMin] = useState<number | null>(null);
  const [driverLocation, setDriverLocation] = useState<DriverLocation | null>(null);
  const [driverOffline, setDriverOffline] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [, setTick] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const subscribedDriverRef = useRef<string | null>(null);
  const latestDriverIdRef = useRef(driverId ?? null);
  const accessTokenRef = useRef(accessToken);
  const orderIdRef = useRef(orderId);
  const connectRef = useRef<(() => void) | null>(null);

  // Keep refs current after render (never during it).
  useEffect(() => {
    latestDriverIdRef.current = driverId ?? null;
  }, [driverId]);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);
  useEffect(() => {
    orderIdRef.current = orderId;
  }, [orderId]);
  // Re-evaluate staleness every second so the stale banner flips even without a
  // new WebSocket location update.
  useEffect(() => {
    if (!driverLocation || driverOffline) {
      return undefined;
    }
    const id = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, [driverLocation, driverOffline]);

  // Fallback polling (GET /orders/{id}/status + GET /dispatch/tracking/{orderId})
  // used when the WebSocket is unavailable.
  const statusQuery = useQuery({
    queryKey: ['tracking', 'status', orderId],
    queryFn: () =>
      api.orders.getStatus(orderId).then(res => res.data as { status: string; etaMin?: number }),
    enabled: !!orderId,
    refetchInterval: 5000,
  });
  const trackingQuery = useQuery({
    queryKey: ['tracking', 'dispatch', orderId],
    queryFn: () => api.dispatch.getTracking(orderId).then(res => res.data as TrackingState),
    enabled: !!orderId,
    refetchInterval: 5000,
  });

  const pollingStatus = statusQuery.data?.status;
  const pollingEta = statusQuery.data?.etaMin ?? trackingQuery.data?.etaMin ?? null;
  const pollingLocation = trackingQuery.data?.driverLocation ?? null;
  const pollingStale = trackingQuery.data?.stale ?? isStale(pollingLocation);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    reconnectAttemptsRef.current = 0;
    if (wsRef.current) {
      wsRef.current.close(1000, 'Client disconnect');
      wsRef.current = null;
    }
    subscribedDriverRef.current = null;
    setIsConnected(false);
  }, []);

  const connect = useCallback(() => {
    const token = accessTokenRef.current;
    if (!token) {
      return;
    }
    const oid = orderIdRef.current;
    const url = `${WS_URL}?token=${encodeURIComponent(token)}`;
    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;
      ws.onopen = () => {
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
        ws.send(
          JSON.stringify({
            type: 'subscribe',
            payload: { channels: [Channels.order(oid)] },
            timestamp: new Date().toISOString(),
          })
        );
        const did = latestDriverIdRef.current;
        if (did) {
          ws.send(
            JSON.stringify({
              type: 'subscribe',
              payload: { channels: [Channels.driver(did)] },
              timestamp: new Date().toISOString(),
            })
          );
          subscribedDriverRef.current = did;
        }
      };
      ws.onmessage = event => {
        try {
          const message = JSON.parse(event.data);
          switch (message.type) {
            case 'order.status.changed': {
              const payload = message.payload as {
                orderId: string;
                status: string;
                etaMin?: number;
                previousStatus?: string;
                timestamp: string;
              };
              if (payload.orderId === oid) {
                setStatus(payload.status);
                setEtaMin(payload.etaMin ?? null);
              }
              break;
            }
            case 'driver.location.updated': {
              const payload = message.payload as DriverLocation;
              const did = latestDriverIdRef.current;
              if (did && payload.driverUserId !== did) {
                break;
              }
              setDriverLocation(payload);
              setDriverOffline(false);
              break;
            }
            case 'driver.offline': {
              const payload = message.payload as {
                driverUserId: string;
                orderId?: string;
                timestamp: string;
              };
              const did = latestDriverIdRef.current;
              if (payload.orderId && payload.orderId !== oid) {
                break;
              }
              if (did && payload.driverUserId && payload.driverUserId !== did) {
                break;
              }
              setDriverOffline(true);
              break;
            }
            default:
              break;
          }
        } catch {
          // Ignore malformed WebSocket messages.
        }
      };
      ws.onclose = () => {
        setIsConnected(false);
        wsRef.current = null;
        subscribedDriverRef.current = null;
        if (reconnectAttemptsRef.current < MAX_RECONNECT_ATTEMPTS) {
          reconnectAttemptsRef.current += 1;
          reconnectTimeoutRef.current = setTimeout(
            () => connectRef.current?.(),
            RECONNECT_INTERVAL
          );
        }
      };
      ws.onerror = () => {
        setIsConnected(false);
        wsRef.current?.close();
        wsRef.current = null;
      };
    } catch {
      setIsConnected(false);
    }
  }, []);

  const reconnect = useCallback(() => {
    reconnectAttemptsRef.current = 0;
    disconnect();
    connect();
  }, [connect, disconnect]);

  // Keep the connect callback ref current so the reconnect timer can invoke it.
  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  // Connect / disconnect when the auth token changes.
  useEffect(() => {
    if (accessTokenRef.current) {
      connect();
    } else {
      disconnect();
    }
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close(1000, 'Unmount');
      }
    };
  }, [connect, disconnect]);

  // Subscribe to the driver channel once a driver is assigned to the order.
  useEffect(() => {
    const did = driverId ?? null;
    if (
      did &&
      wsRef.current?.readyState === WebSocket.OPEN &&
      subscribedDriverRef.current !== did
    ) {
      wsRef.current.send(
        JSON.stringify({
          type: 'subscribe',
          payload: { channels: [Channels.driver(did)] },
          timestamp: new Date().toISOString(),
        })
      );
      subscribedDriverRef.current = did;
    }
  }, [driverId]);

  // Derive effective values during render so no setState is needed in effects.
  const effectiveStatus = isConnected ? status : (pollingStatus ?? status);
  const effectiveEtaMin = isConnected ? etaMin : (pollingEta ?? etaMin);
  const effectiveDriverLocation = isConnected
    ? driverLocation
    : (pollingLocation ?? driverLocation);
  const effectiveDriverStale =
    driverOffline ||
    (isConnected ? isStale(driverLocation) : (pollingStale ?? isStale(driverLocation)));

  return {
    status: effectiveStatus,
    etaMin: effectiveEtaMin,
    driverLocation: effectiveDriverLocation,
    driverStale: effectiveDriverStale,
    driverOffline,
    isConnected,
    reconnect,
  };
}
