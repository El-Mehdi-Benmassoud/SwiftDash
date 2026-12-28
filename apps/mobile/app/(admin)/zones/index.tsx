import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { ZoneCard } from '@/components/admin/zones/ZoneCard';

type Zone = {
  id: string;
  name: string;
  coveragePolygon: object;
  baseDeliveryFee: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
};

export default function AdminZonesScreen() {
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formFee, setFormFee] = useState('');
  const [formActive, setFormActive] = useState(true);

  useAuthStore(state => state.accessToken);

  const fetchZones = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listZones({ page: 0, size: 50 });
      setZones((res.data?.content || res.data || []) as Zone[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load zones');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchZones();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createZone = async () => {
    if (!formName || !formFee) return;
    try {
      await api.admin.createZone({
        name: formName,
        coveragePolygon: { type: 'Polygon', coordinates: [] },
        baseDeliveryFee: Number(formFee),
        isActive: formActive,
      });
      setFormName('');
      setFormFee('');
      setFormActive(true);
      setEditingId(null);
      await fetchZones();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create zone');
    }
  };

  const updateZone = async (id: string) => {
    try {
      await api.admin.updateZone(id, {
        name: formName,
        baseDeliveryFee: Number(formFee),
        isActive: formActive,
      });
      setFormName('');
      setFormFee('');
      setFormActive(true);
      setEditingId(null);
      await fetchZones();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update zone');
    }
  };

  const deleteZone = async (id: string) => {
    Alert.alert('Delete zone', 'Are you sure you want to delete this zone?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await api.admin.deleteZone(id);
            await fetchZones();
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to delete zone');
          }
        },
      },
    ]);
  };

  const isEditing = editingId !== null;

  if (loading) {
    return <LoadingState />;
  }

  if (error && zones.length === 0) {
    return <ErrorState message={error} onRetry={fetchZones} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Zone Management</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>{isEditing ? 'Edit Zone' : 'Create Zone'}</Text>
        <Input placeholder="Zone name" value={formName} onChangeText={setFormName} />
        <Input
          placeholder="Base delivery fee"
          value={formFee}
          onChangeText={setFormFee}
          keyboardType="numeric"
        />
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Active</Text>
          <TouchableOpacity style={styles.toggle} onPress={() => setFormActive(!formActive)}>
            <Text style={styles.toggleText}>{formActive ? 'ON' : 'OFF'}</Text>
          </TouchableOpacity>
        </View>
        <Button
          title={isEditing ? 'Save Zone' : 'Create Zone'}
          onPress={isEditing ? () => updateZone(editingId!) : createZone}
        />
        {!isEditing && (
          <Button
            title="Cancel"
            variant="secondary"
            onPress={() => {
              setFormName('');
              setFormFee('');
              setFormActive(true);
            }}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Zones</Text>
        {(zones || []).length === 0 ? (
          <EmptyState message="No zones defined" />
        ) : (
          <View style={styles.zonesList}>
            {(zones || []).map(zone => (
              <ZoneCard
                key={zone.id}
                name={zone.name}
                baseDeliveryFee={zone.baseDeliveryFee}
                isActive={zone.isActive}
                onEdit={() => {
                  setEditingId(zone.id);
                  setFormName(zone.name);
                  setFormFee(String(zone.baseDeliveryFee));
                  setFormActive(zone.isActive);
                }}
                onDelete={() => deleteZone(zone.id)}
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
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  formTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  toggleLabel: { fontSize: 14, color: '#475569' },
  toggle: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FDF4F0',
  },
  toggleText: { fontSize: 14, fontWeight: '700', color: '#EA580C' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  zonesList: { gap: 10 },
});
