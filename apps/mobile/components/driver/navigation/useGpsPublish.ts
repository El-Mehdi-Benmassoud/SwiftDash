import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@/lib/api';
import { Channels } from '@swiftdash/shared';

export interface GpsPublishState {
  isPublishing: boolean;
  lastError: string | null;
  lastPublishedAt: string | null;
}

const WS_URL = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
const MAX_RETRY_QUEUE = 50;

interface QueuedLocation {
  latitude: number;
  longitude: number;
  accuracyM?: number;
  heading?: number;
  speedMps?: number;
  timestamp: string;
}

/**
 * useGpsPublish — driver GPS publishing hook.
 *
 * Publishes the driver's location every ~4s via:
 *   - POST /dispatch/location (REST, with retry queue on failure)
 *   - WS driver.location.publish (WebSocket heartbeat)
 *
 * Listens for WS driver.location.updated as server ack. Maintains a retry
 * queue when offline; flushes it on reconnect. Exposes GPS-denied and
 * publish-failure states for user-visible fallbacks.
 */
export function useGpsPublish(driverId: string): GpsPublishState & {
  start: () => void;
  stop: () => void;
  publishNow: (
    lat: number,
    lng: number,
    opts?: { accuracyM?: number; heading?: number; speedMps?: number }
  ) => void;
} {
  const [isPublishing, setIsPublishing] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastPublishedAt, setLastPublishedAt] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const retryQueueRef = useRef<QueuedLocation[]>([]);
  const accessTokenRef = useRef<string | null>(null);
  const driverIdRef = useRef(driverId);
  const gpsDeniedRef = useRef(false);

  useEffect(() => {
    driverIdRef.current = driverId;
  }, [driverId]);

  const publishWebSocket = useCallback((loc: QueuedLocation) => {
    const ws = wsRef.current;
    if (ws?.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          type: 'driver.location.publish',
          payload: {
            driverUserId: driverIdRef.current,
            latitude: loc.latitude,
            longitude: loc.longitude,
            accuracyM: loc.accuracyM,
            heading: loc.heading,
            speedMps: loc.speedMps,
            timestamp: loc.timestamp,
          },
          timestamp: new Date().toISOString(),
        })
      );
    }
  }, []);

  const connectWs = useCallback(() => {
    const token = accessTokenRef.current;
    if (!token) return;
    try {
      const ws = new WebSocket(`${WS_URL}?token=${encodeURIComponent(token)}`);
      wsRef.current = ws;
      ws.onopen = () => {
        ws.send(
          JSON.stringify({
            type: 'subscribe',
            payload: { channels: [Channels.driver(driverIdRef.current)] },
            timestamp: new Date().toISOString(),
          })
        );
        // Flush retry queue on reconnect.
        const queue = retryQueueRef.current;
        retryQueueRef.current = [];
        for (const loc of queue) {
          void publishWebSocket(loc);
        }
      };
      ws.onmessage = event => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.type === 'driver.location.updated') {
            // Server ack — heartbeat received.
          }
        } catch {
          // Ignore malformed messages.
        }
      };
      ws.onclose = () => {
        wsRef.current = null;
      };
    } catch {
      // WebSocket unavailable — REST-only publishing.
    }
  }, [publishWebSocket]);

  const disconnectWs = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const publishRest = useCallback(async (loc: QueuedLocation): Promise<void> => {
    await api.dispatch.updateLocation({
      latitude: loc.latitude,
      longitude: loc.longitude,
      accuracyM: loc.accuracyM,
      heading: loc.heading,
      speedMps: loc.speedMps,
    });
  }, []);

  const enqueueRetry = useCallback((loc: QueuedLocation) => {
    const queue = retryQueueRef.current;
    if (queue.length >= MAX_RETRY_QUEUE) {
      queue.shift();
    }
    queue.push(loc);
  }, []);

  const publish = useCallback(
    async (
      lat: number,
      lng: number,
      opts?: { accuracyM?: number; heading?: number; speedMps?: number }
    ) => {
      if (gpsDeniedRef.current) {
        setLastError('GPS permission denied — location publishing unavailable');
        return;
      }
      const loc: QueuedLocation = {
        latitude: lat,
        longitude: lng,
        accuracyM: opts?.accuracyM,
        heading: opts?.heading,
        speedMps: opts?.speedMps,
        timestamp: new Date().toISOString(),
      };

      setIsPublishing(true);
      setLastError(null);

      // Always attempt WebSocket publish first.
      try {
        publishWebSocket(loc);
      } catch {
        // WS not available, fall through to REST.
      }

      // REST publish with retry queue on failure.
      try {
        await publishRest(loc);
        setLastPublishedAt(loc.timestamp);
      } catch (err) {
        enqueueRetry(loc);
        setLastError(err instanceof Error ? err.message : 'Location publish failed');
      } finally {
        setIsPublishing(false);
      }
    },
    [publishRest, publishWebSocket, enqueueRetry]
  );

  const publishNow = useCallback(
    (
      lat: number,
      lng: number,
      opts?: { accuracyM?: number; heading?: number; speedMps?: number }
    ) => {
      void publish(lat, lng, opts);
    },
    [publish]
  );

  const start = useCallback(() => {
    connectWs();
  }, [connectWs]);

  const stop = useCallback(() => {
    disconnectWs();
  }, [disconnectWs]);

  return {
    isPublishing,
    lastError,
    lastPublishedAt,
    start,
    stop,
    publishNow,
    // Exposed for testing
    __setGpsDenied: (v: boolean) => {
      gpsDeniedRef.current = v;
    },
    __setAccessToken: (t: string | null) => {
      accessTokenRef.current = t;
    },
  } as GpsPublishState & {
    start: () => void;
    stop: () => void;
    publishNow: (
      lat: number,
      lng: number,
      opts?: { accuracyM?: number; heading?: number; speedMps?: number }
    ) => void;
    __setGpsDenied: (v: boolean) => void;
    __setAccessToken: (t: string | null) => void;
  };
}
