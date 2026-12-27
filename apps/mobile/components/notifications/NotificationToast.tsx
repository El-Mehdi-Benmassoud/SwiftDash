import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNotificationsWebSocket } from '@/hooks/useWebSocket';

/**
 * In-app toast for incoming `notification.created` WebSocket events
 * (channel `user:{userId}`). Shows one toast at a time, auto-dismissing after 4s.
 */
export function NotificationToast() {
  const { notifications } = useNotificationsWebSocket();
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visible = notifications.find(n => n.id !== dismissedId) ?? null;

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (!visible) {
      return;
    }
    timerRef.current = setTimeout(() => {
      setDismissedId(visible.id);
      timerRef.current = null;
    }, 4000);
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.toast}>
      <Text style={styles.title}>{visible.title}</Text>
      <Text style={styles.body}>{visible.body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 12,
    margin: 16,
    alignSelf: 'center',
    width: 300,
  },
  title: { fontSize: 14, fontWeight: '700', color: '#fff' },
  body: { fontSize: 13, color: '#fff', marginTop: 2 },
});
