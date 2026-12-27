import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

export interface Preferences {
  id: string;
  userId: string;
  emailEnabled: boolean;
  pushEnabled: boolean;
  orderUpdates: boolean;
  promotions: boolean;
  updatedAt?: string;
}

export interface PreferencesUpdateRequest {
  emailEnabled?: boolean;
  pushEnabled?: boolean;
  orderUpdates?: boolean;
  promotions?: boolean;
}

export interface PaginatedNotifications {
  content: Notification[];
  total: number;
  page?: number;
  size?: number;
}

export const notificationKeys = {
  all: ['notifications'] as const,
  list: (params?: { page?: number; size?: number }) => ['notifications', 'list', params] as const,
  preferences: ['notifications', 'preferences'] as const,
};

export function useNotifications(params?: { page?: number; size?: number }) {
  return useQuery<PaginatedNotifications>({
    queryKey: notificationKeys.list(params),
    queryFn: async () => {
      const res = await api.notifications.list(params);
      return res.data as PaginatedNotifications;
    },
  });
}

export function useMarkNotificationRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await api.notifications.markRead(id);
      return res.data as Notification;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useNotificationPreferences() {
  return useQuery<Preferences>({
    queryKey: notificationKeys.preferences,
    queryFn: async () => {
      const res = await api.notifications.getPreferences();
      return res.data as Preferences;
    },
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: PreferencesUpdateRequest) => {
      const res = await api.notifications.updatePreferences(data as Record<string, unknown>);
      return res.data as Preferences;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
      queryClient.invalidateQueries({ queryKey: notificationKeys.preferences });
    },
  });
}
