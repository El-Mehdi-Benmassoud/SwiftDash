import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ErrorState } from '@/components/ui/ErrorState';
import { ListItem } from '@/components/ui/ListItem';
import { LoadingState } from '@/components/ui/LoadingState';
import { useUpdateNotificationPreferences, useNotificationPreferences } from './useNotifications';
import type { PreferencesUpdateRequest } from './useNotifications';

type PreferenceKey = 'emailEnabled' | 'pushEnabled' | 'orderUpdates' | 'promotions';

const PREFERENCES: Array<{ key: PreferenceKey; title: string; subtitle: string }> = [
  { key: 'emailEnabled', title: 'Email notifications', subtitle: 'Receive order updates by email' },
  {
    key: 'pushEnabled',
    title: 'Push notifications',
    subtitle: 'Receive real-time alerts on your device',
  },
  { key: 'orderUpdates', title: 'Order updates', subtitle: 'Status changes for your orders' },
  { key: 'promotions', title: 'Promotions', subtitle: 'Offers and discounts' },
];

export function NotificationPreferences() {
  const { data, isLoading, error, refetch } = useNotificationPreferences();
  const updatePrefs = useUpdateNotificationPreferences();

  const [saving, setSaving] = useState<Set<PreferenceKey>>(new Set());

  if (isLoading && !data) {
    return <LoadingState />;
  }

  if (error && !data) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState
          message="Failed to load preferences. Please try again."
          onRetry={() => refetch()}
        />
      </View>
    );
  }

  const prefs = data!;

  const toggle = (key: PreferenceKey) => {
    if (saving.has(key)) {
      return;
    }
    const next = !prefs[key];
    setSaving((prev: Set<PreferenceKey>) => new Set([...prev, key]));
    const update: PreferencesUpdateRequest = {};
    update[key] = next;
    updatePrefs.mutate(update as Record<string, unknown>, {
      onSettled: () => {
        setSaving(prev => {
          const nextSet = new Set(prev);
          nextSet.delete(key);
          return nextSet;
        });
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notification preferences</Text>
      <Text style={styles.subtitle}>Choose which notifications you want to receive.</Text>
      {PREFERENCES.map(pref => {
        const enabled = prefs[pref.key];
        return (
          <ListItem
            key={pref.key}
            title={pref.title}
            subtitle={`${pref.subtitle} \u2022 ${enabled ? 'On' : 'Off'}`}
            rightElement={<Text style={styles.valueText}>{enabled ? 'On' : 'Off'}</Text>}
            onPress={() => toggle(pref.key)}
            style={styles.item}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  title: { fontSize: 18, fontWeight: '700', color: '#111', marginTop: 16, marginHorizontal: 16 },
  subtitle: { fontSize: 14, color: '#8E8E93', marginHorizontal: 16, marginTop: 4 },
  item: { backgroundColor: '#fff', marginVertical: 4 },
  valueText: { fontSize: 14, fontWeight: '600', color: '#007AFF' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
