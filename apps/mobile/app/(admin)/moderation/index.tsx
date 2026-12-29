import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Input } from '@/components/ui/Input';
import { ListItem } from '@/components/ui/ListItem';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';

type User = {
  id: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  role: 'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN';
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

const nextRole = (role: string): string => {
  if (role === 'CUSTOMER') return 'MERCHANT';
  if (role === 'MERCHANT') return 'DRIVER';
  if (role === 'DRIVER') return 'CUSTOMER';
  return 'CUSTOMER';
};

export default function AdminModerationScreen() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterRole, setFilterRole] = useState<string>('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);

  const user = useAuthStore(state => state.user);
  useAuthStore(state => state.accessToken);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listUsers({
        role: filterRole || undefined,
        isActive: filterActive === null ? undefined : filterActive,
        page: 0,
        size: 50,
      });
      setUsers((res.data?.content || res.data || []) as User[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filterRole, filterActive]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleUser = async (id: string, isActive: boolean) => {
    if (user?.id === id) {
      Alert.alert('Cannot deactivate own account', 'You cannot deactivate your own account.');
      return;
    }
    try {
      await api.admin.updateUser(id, { isActive });
      await fetchUsers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
    }
  };

  const changeRole = async (id: string, role: string) => {
    try {
      await api.admin.updateUser(id, { role });
      await fetchUsers();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update role');
    }
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error && users.length === 0) {
    return <ErrorState message={error} onRetry={fetchUsers} />;
  }

  const filteredUsers = users.filter(u => {
    const matchesRole = !filterRole || u.role === filterRole;
    const matchesActive = filterActive === null || u.isActive === filterActive;
    return matchesRole && matchesActive;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Moderation</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.filterRow}>
        <Input
          placeholder="Filter by role (CUSTOMER/MERCHANT/DRIVER/ADMIN)"
          value={filterRole}
          onChangeText={setFilterRole}
        />
        <TouchableOpacity style={styles.toggle} onPress={() => setFilterActive(null)}>
          <Text style={styles.toggleText}>All</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toggle} onPress={() => setFilterActive(true)}>
          <Text style={styles.toggleText}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toggle} onPress={() => setFilterActive(false)}>
          <Text style={styles.toggleText}>Inactive</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Users</Text>
        {filteredUsers.length === 0 ? (
          <EmptyState message="No users found" />
        ) : (
          <View style={styles.usersList}>
            {filteredUsers.map(u => (
              <ListItem
                key={u.id}
                title={u.email}
                subtitle={`${u.role} • ${u.isActive ? 'Active' : 'Inactive'}`}
                rightElement={
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.roleButton}
                      onPress={() => changeRole(u.id, nextRole(u.role))}
                    >
                      <Text style={styles.roleText}>Change Role</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.toggleButton}
                      onPress={() => toggleUser(u.id, !u.isActive)}
                    >
                      <Text style={styles.toggleText}>{u.isActive ? 'Suspend' : 'Activate'}</Text>
                    </TouchableOpacity>
                  </View>
                }
              />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF7ED' },
  contentContainer: { padding: 16 },
  header: { marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '700', color: '#0F172A' },
  errorBanner: {
    backgroundColor: '#FF3B30',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  errorText: { color: '#fff', fontSize: 14 },
  filterRow: { gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  toggle: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#FDF4F0',
  },
  toggleText: { fontSize: 12, fontWeight: '700', color: '#EA580C' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  usersList: { gap: 8 },
  actions: { flexDirection: 'row', gap: 6 },
  roleButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#FDF4F0',
  },
  roleText: { fontSize: 11, color: '#EA580C' },
  toggleButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#FEE2E2',
  },
});
