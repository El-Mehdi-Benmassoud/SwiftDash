import { StyleSheet, Text, View } from 'react-native';
import { useCallback } from 'react';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Button } from '@/components/ui/Button';
import { useMarkNotificationRead, useNotifications } from './useNotifications';
import type { Notification } from './useNotifications';
import { NotificationItem } from './NotificationItem';

interface NotificationListProps {
  /** Optional pre-loaded page; when omitted the component fetches it. */
  notifications?: Notification[];
  params?: { page?: number; size?: number };
}

export function NotificationList({
  notifications: initialNotifications,
  params,
}: NotificationListProps) {
  const { data, isLoading, error, refetch } = useNotifications(params);
  const markRead = useMarkNotificationRead();

  const notifications = initialNotifications ?? data?.content ?? [];

  const handleMarkRead = useCallback((id: string) => markRead.mutateAsync(id), [markRead]);

  if (isLoading && notifications.length === 0) {
    return <LoadingState />;
  }

  if (error && notifications.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState
          message="Failed to load notifications. Please try again."
          onRetry={() => refetch()}
        />
      </View>
    );
  }

  if (notifications.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState message="No notifications yet" />
      </View>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unreadCount > 0 && <Text style={styles.unreadText}>{unreadCount} unread</Text>}
      </View>
      {notifications.map(notification => (
        <NotificationItem
          key={notification.id}
          notification={notification}
          onMarkRead={handleMarkRead}
        />
      ))}
      <View style={styles.footer}>
        <Button title="Refresh" variant="outline" onPress={() => refetch()} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
    paddingHorizontal: 16,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#111' },
  unreadText: { fontSize: 14, color: '#007AFF', fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  footer: { padding: 16 },
});
