import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ListItem } from '@/components/ui/ListItem';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';

type Promotion = {
  id: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrder?: number | null;
  maxDiscount?: number | null;
  startsAt: string;
  expiresAt: string;
  isActive: boolean;
  usageLimit?: number | null;
  createdAt?: string;
};

export default function AdminPromotionsScreen() {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formCode, setFormCode] = useState('');
  const [formDiscountType, setFormDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [formDiscountValue, setFormDiscountValue] = useState('');
  const [formStartsAt, setFormStartsAt] = useState('');
  const [formExpiresAt, setFormExpiresAt] = useState('');
  const [formIsActive, setFormIsActive] = useState(true);

  useAuthStore(state => state.accessToken);

  const fetchPromotions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.listPromotions({ page: 0, size: 50 });
      setPromotions((res.data?.content || res.data || []) as Promotion[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load promotions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPromotions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createPromotion = async () => {
    if (!formCode || !formDiscountValue || !formStartsAt || !formExpiresAt) return;
    try {
      await api.admin.createPromotion({
        code: formCode,
        discountType: formDiscountType,
        discountValue: Number(formDiscountValue),
        startsAt: formStartsAt,
        expiresAt: formExpiresAt,
        isActive: formIsActive,
      });
      setFormCode('');
      setFormDiscountType('percent');
      setFormDiscountValue('');
      setFormStartsAt('');
      setFormExpiresAt('');
      setFormIsActive(true);
      setEditingId(null);
      await fetchPromotions();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create promotion');
    }
  };

  const updatePromotion = async (id: string) => {
    try {
      await api.admin.updatePromotion(id, {
        code: formCode,
        discountType: formDiscountType,
        discountValue: Number(formDiscountValue),
        startsAt: formStartsAt,
        expiresAt: formExpiresAt,
        isActive: formIsActive,
      });
      setFormCode('');
      setFormDiscountType('percent');
      setFormDiscountValue('');
      setFormStartsAt('');
      setFormExpiresAt('');
      setFormIsActive(true);
      setEditingId(null);
      await fetchPromotions();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update promotion');
    }
  };

  const deletePromotion = async (id: string) => {
    Alert.alert('Delete promotion', 'Are you sure you want to deactivate this promotion?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await api.admin.deletePromotion(id);
            await fetchPromotions();
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to delete promotion');
          }
        },
      },
    ]);
  };

  const isEditing = editingId !== null;

  if (loading) {
    return <LoadingState />;
  }

  if (error && promotions.length === 0) {
    return <ErrorState message={error} onRetry={fetchPromotions} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Promotions</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>{isEditing ? 'Edit Promotion' : 'Create Promotion'}</Text>
        <Input placeholder="Promo code" value={formCode} onChangeText={setFormCode} />
        <TouchableOpacity
          style={styles.toggle}
          onPress={() => setFormDiscountType(formDiscountType === 'percent' ? 'fixed' : 'percent')}
        >
          <Text style={styles.toggleText}>Discount: {formDiscountType}</Text>
        </TouchableOpacity>
        <Input
          placeholder="Discount value"
          value={formDiscountValue}
          onChangeText={setFormDiscountValue}
          keyboardType="numeric"
        />
        <Input placeholder="Starts at (ISO)" value={formStartsAt} onChangeText={setFormStartsAt} />
        <Input
          placeholder="Expires at (ISO)"
          value={formExpiresAt}
          onChangeText={setFormExpiresAt}
        />
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Active</Text>
          <TouchableOpacity style={styles.toggle} onPress={() => setFormIsActive(!formIsActive)}>
            <Text style={styles.toggleText}>{formIsActive ? 'ON' : 'OFF'}</Text>
          </TouchableOpacity>
        </View>
        <Button
          title={isEditing ? 'Save Promotion' : 'Create Promotion'}
          onPress={isEditing ? () => updatePromotion(editingId!) : createPromotion}
        />
        {!isEditing && (
          <Button
            title="Cancel"
            variant="secondary"
            onPress={() => {
              setFormCode('');
              setFormDiscountType('percent');
              setFormDiscountValue('');
              setFormStartsAt('');
              setFormExpiresAt('');
              setFormIsActive(true);
            }}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Promotions</Text>
        {(promotions || []).length === 0 ? (
          <EmptyState message="No promotions defined" />
        ) : (
          <View style={styles.promosList}>
            {(promotions || []).map(promo => (
              <ListItem
                key={promo.id}
                title={promo.code}
                subtitle={`${promo.discountType} ${promo.discountValue} • ${promo.isActive ? 'Active' : 'Inactive'}`}
                rightElement={
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => deletePromotion(promo.id)}
                  >
                    <Text style={styles.deleteText}>Delete</Text>
                  </TouchableOpacity>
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
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  formTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 12 },
  toggle: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#FDF4F0',
    marginBottom: 8,
  },
  toggleText: { fontSize: 14, fontWeight: '700', color: '#EA580C' },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 8,
  },
  toggleLabel: { fontSize: 14, color: '#475569' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  promosList: { gap: 8 },
  deleteButton: { padding: 4 },
  deleteText: { fontSize: 12, color: '#FF3B30' },
});
