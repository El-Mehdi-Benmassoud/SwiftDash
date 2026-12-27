import { StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/ui/Badge';
import { ListItem } from '@/components/ui/ListItem';
import type { Notification } from './useNotifications';

interface NotificationItemProps {
  notification: Notification;
  onMarkRead: (id: string) => void;
}

const TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
};

export function NotificationItem({ notification, onMarkRead }: NotificationItemProps) {
  const createdAt = new Date(notification.createdAt).toLocaleString(undefined, TIME_FORMAT_OPTIONS);

  return (
    <ListItem
      title={notification.title}
      subtitle={notification.body}
      rightElement={
        <View style={styles.row}>
          <Badge
            text={notification.isRead ? 'Read' : 'Unread'}
            variant={notification.isRead ? 'success' : 'info'}
            style={styles.badge}
          />
          <Text style={styles.time}>{createdAt}</Text>
        </View>
      }
      onPress={() => onMarkRead(notification.id)}
      style={styles.item}
      titleStyle={{ color: notification.isRead ? '#8E8E93' : '#000' }}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  badge: { minWidth: 56, alignItems: 'center' },
  time: { fontSize: 12, color: '#8E8E93', marginLeft: 6 },
  item: { backgroundColor: '#fff' },
});
