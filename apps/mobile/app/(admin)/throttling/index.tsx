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

type ThrottleRule = {
  role: 'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN';
  path: string;
  rpm: number;
  burst: number;
};

export default function AdminThrottlingScreen() {
  const [rules, setRules] = useState<ThrottleRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formRole, setFormRole] = useState<'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN'>(
    'CUSTOMER'
  );
  const [formPath, setFormPath] = useState('');
  const [formRpm, setFormRpm] = useState('');
  const [formBurst, setFormBurst] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useAuthStore(state => state.accessToken);

  const fetchThrottling = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.admin.getThrottling();
      setRules((res.data || []) as ThrottleRule[]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load throttling config');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchThrottling();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateForm = () => {
    if (!formRole || !formPath) {
      setFormError('Role and path are required');
      return false;
    }
    const rpm = Number(formRpm);
    const burst = Number(formBurst);
    if (!Number.isFinite(rpm) || rpm < 1) {
      setFormError('RPM must be a number >= 1');
      return false;
    }
    if (!Number.isFinite(burst) || burst < 1) {
      setFormError('Burst must be a number >= 1');
      return false;
    }
    setFormError(null);
    return true;
  };

  const createRule = async () => {
    if (!validateForm()) return;
    try {
      await api.admin.updateThrottling([
        ...rules,
        {
          role: formRole,
          path: formPath,
          rpm: Number(formRpm),
          burst: Number(formBurst),
        },
      ]);
      setFormRole('CUSTOMER');
      setFormPath('');
      setFormRpm('');
      setFormBurst('');
      setEditingIndex(null);
      await fetchThrottling();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to add throttling rule');
    }
  };

  const updateRule = async (index: number) => {
    if (!validateForm()) return;
    try {
      const next = [...rules];
      next[index] = {
        role: formRole,
        path: formPath,
        rpm: Number(formRpm),
        burst: Number(formBurst),
      };
      await api.admin.updateThrottling(next);
      setFormRole('CUSTOMER');
      setFormPath('');
      setFormRpm('');
      setFormBurst('');
      setEditingIndex(null);
      await fetchThrottling();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update throttling rule');
    }
  };

  const deleteRule = async (index: number) => {
    Alert.alert('Delete rule', 'Are you sure you want to remove this throttling rule?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            const next = rules.filter((_, i) => i !== index);
            await api.admin.updateThrottling(next);
            if (editingIndex === index) {
              setFormRole('CUSTOMER');
              setFormPath('');
              setFormRpm('');
              setFormBurst('');
              setEditingIndex(null);
            }
            await fetchThrottling();
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to delete throttling rule');
          }
        },
      },
    ]);
  };

  const isEditing = editingIndex !== null;

  if (loading) {
    return <LoadingState />;
  }

  if (error && rules.length === 0) {
    return <ErrorState message={error} onRetry={fetchThrottling} />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Throttling Configuration</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      <View style={styles.formCard}>
        <Text style={styles.formTitle}>
          {isEditing ? 'Edit Throttling Rule' : 'Add Throttling Rule'}
        </Text>
        <TouchableOpacity
          style={styles.toggle}
          onPress={() =>
            setFormRole(
              formRole === 'CUSTOMER'
                ? 'MERCHANT'
                : formRole === 'MERCHANT'
                  ? 'DRIVER'
                  : formRole === 'DRIVER'
                    ? 'ADMIN'
                    : 'CUSTOMER'
            )
          }
        >
          <Text style={styles.toggleText}>Role: {formRole}</Text>
        </TouchableOpacity>
        <Input placeholder="Path (e.g. /auth/login)" value={formPath} onChangeText={setFormPath} />
        <Input
          placeholder="RPM (req/min)"
          value={formRpm}
          onChangeText={setFormRpm}
          keyboardType="numeric"
        />
        <Input
          placeholder="Burst"
          value={formBurst}
          onChangeText={setFormBurst}
          keyboardType="numeric"
        />
        {formError && (
          <View style={styles.formError}>
            <Text style={styles.formErrorText}>{formError}</Text>
          </View>
        )}
        <Button
          title={isEditing ? 'Save Rule' : 'Add Rule'}
          onPress={isEditing ? () => updateRule(editingIndex!) : createRule}
        />
        {!isEditing && (
          <Button
            title="Cancel"
            variant="secondary"
            onPress={() => {
              setFormRole('CUSTOMER');
              setFormPath('');
              setFormRpm('');
              setFormBurst('');
            }}
          />
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rate-Limit Rules</Text>
        {(rules || []).length === 0 ? (
          <EmptyState message="No throttling rules defined" />
        ) : (
          <View style={styles.rulesList}>
            {(rules || []).map((rule, i) => (
              <ListItem
                key={`${rule.role}:${rule.path}`}
                title={`${rule.role} — ${rule.path}`}
                subtitle={`${rule.rpm} rpm • burst ${rule.burst}`}
                rightElement={
                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.editButton}
                      onPress={() => {
                        setEditingIndex(i);
                        setFormRole(rule.role);
                        setFormPath(rule.path);
                        setFormRpm(String(rule.rpm));
                        setFormBurst(String(rule.burst));
                      }}
                    >
                      <Text style={styles.editText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteButton} onPress={() => deleteRule(i)}>
                      <Text style={styles.deleteText}>Delete</Text>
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
  formError: { marginBottom: 8 },
  formErrorText: { fontSize: 12, color: '#FF3B30' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  rulesList: { gap: 8 },
  actions: { flexDirection: 'row', gap: 6 },
  editButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#FDF4F0',
  },
  editText: { fontSize: 11, color: '#EA580C' },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    backgroundColor: '#FEE2E2',
  },
  deleteText: { fontSize: 11, color: '#FF3B30' },
});
