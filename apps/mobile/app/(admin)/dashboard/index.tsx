import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { StatCard, AlertsList } from '@/components/admin/dashboard';

type DashboardStats = {
  activeOrders: number;
  driversOnline: number;
  merchantsOnline: number;
  alerts: Array<{
    type: string;
    driverUserId?: string | null;
    orderId?: string | null;
    message?: string | null;
  }>;
};

export default function AdminDashboardScreen() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offers, setOffers] = useState<Array<{ id: string; status: string }>>([]);
  const [wsConnected, setWsConnected] = useState(false);

  useAuthStore(state => state.accessToken);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.getDashboardStats();
      setStats((res.data || {}) as DashboardStats);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOffers = useCallback(async () => {
    try {
      const res = await api.dispatch.listOffers({ status: 'offered' });
      setOffers((res.data || []) as Array<{ id: string; status: string }>);
    } catch {
      // offers volume is advisory; do not block the dashboard
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchStats();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // WebSocket subscription (best-effort; degrades gracefully if WS unavailable)
  useEffect(() => {
    let ws: WebSocket | null = null;
    if (typeof WebSocket !== 'undefined') {
      try {
        ws = new WebSocket('ws://localhost:8080/ws');
        ws.onopen = () => {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setWsConnected(true);
        };
        ws.onclose = () => {
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setWsConnected(false);
        };
        ws.onmessage = event => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.eventType === 'order.status.changed') {
              fetchStats();
            }
            if (msg.eventType === 'driver.offline') {
              fetchStats();
            }
          } catch {
            // ignore malformed WS messages
          }
        };
      } catch {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setWsConnected(false);
      }
    }
    return () => {
      ws?.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pendingOffers = offers.filter(o => o.status === 'offered').length;

  if (loading) {
    return <LoadingState />;
  }

  if (error && !stats) {
    return <ErrorState message={error} onRetry={fetchStats} />;
  }

  if (!stats) {
    return <EmptyState message="No dashboard data available" />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Admin Dashboard</Text>
        <View style={styles.wsStatus}>
          <View style={[styles.wsDot, { backgroundColor: wsConnected ? '#34C759' : '#FF3B30' }]} />
          <Text style={styles.wsLabel}>{wsConnected ? 'Live' : 'Offline'}</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <StatCard label="Active Orders" value={stats.activeOrders} />
        <StatCard label="Drivers Online" value={stats.driversOnline} />
        <StatCard label="Merchants Online" value={stats.merchantsOnline} />
        <StatCard label="Pending Offers" value={pendingOffers} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Active Alerts</Text>
        <AlertsList alerts={stats.alerts || []} />
        {(stats.alerts || []).length === 0 && <EmptyState message="No active alerts" />}
      </View>

      <View style={styles.actions}>
        <Button title="Refresh Stats" onPress={fetchStats} disabled={loading} />
        <TouchableOpacity
          style={[
            styles.refreshButton,
            loading && { opacity: 0.5, pointerEvents: 'none' as const },
          ]}
          onPress={fetchStats}
          disabled={loading}
        >
          <ActivityIndicator size="small" color="#EA580C" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7ED' },
  contentContainer: { padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A' },
  wsStatus: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  wsDot: { width: 8, height: 8, borderRadius: 4 },
  wsLabel: { fontSize: 12, fontWeight: '600', color: '#475569' },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  actions: { gap: 10, marginTop: 8 },
  refreshButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
