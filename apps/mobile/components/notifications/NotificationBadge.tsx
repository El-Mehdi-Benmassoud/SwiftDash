import { useNotificationsWebSocket } from '@/hooks/useWebSocket';
import { Badge } from '@/components/ui/Badge';

/**
 * Unread-notification badge driven by the shared WebSocket connection.
 * Shows the live unread count from `notification.created` events on `user:{userId}`.
 */
export function NotificationBadge() {
  const { unreadCount } = useNotificationsWebSocket();

  if (!unreadCount || unreadCount <= 0) {
    return null;
  }

  return <Badge text={String(unreadCount)} variant="info" />;
}
