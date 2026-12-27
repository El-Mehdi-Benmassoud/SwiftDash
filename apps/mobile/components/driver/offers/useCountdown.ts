import { useEffect, useState } from 'react';

/**
 * Seconds remaining until an offer expires (60s TTL from expiresAt).
 * Returns 0 once the TTL has elapsed.
 */
export function useCountdown(expiresAt: string): number {
  const expiry = new Date(expiresAt).getTime();

  const [seconds, setSeconds] = useState(() =>
    Math.max(0, Math.ceil((expiry - Date.now()) / 1000))
  );

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds(() => Math.max(0, Math.ceil((expiry - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [expiry]);

  return seconds;
}
