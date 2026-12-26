import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { MenuCategory } from '@swiftdash/shared';

export interface CategoryFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: { name: string; description?: string; sortOrder?: number }) => void;
  initialData?: MenuCategory | null;
  isLoading?: boolean;
}

export function CategoryForm({
  visible,
  onClose,
  onSubmit,
  initialData,
  isLoading = false,
}: CategoryFormProps) {
  const [name, setName] = React.useState(initialData?.name ?? '');
  const [description, setDescription] = React.useState(initialData?.description ?? '');
  const [sortOrder, setSortOrder] = React.useState(
    initialData?.sortOrder !== undefined ? String(initialData.sortOrder) : ''
  );
  const [errors, setErrors] = React.useState<{ name?: string; sortOrder?: string }>({});

  const isEdit = !!initialData?.id;

  const validate = (): boolean => {
    const next: { name?: string; sortOrder?: string } = {};
    if (!name.trim()) {
      next.name = 'Category name is required';
    }
    if (sortOrder !== '' && sortOrder !== undefined) {
      const n = Number(sortOrder);
      if (!Number.isFinite(n) || n < 0) {
        next.sortOrder = 'Sort order must be a non-negative number';
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      sortOrder: sortOrder ? Number(sortOrder) : undefined,
    });
  };

  return (
    <Modal visible={visible} transparent onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} onPress={onClose} />
      <View style={styles.wrapper}>
        <View style={styles.card}>
          <Text style={styles.title}>{isEdit ? 'Edit Category' : 'New Category'}</Text>

          <Input
            placeholder="Category name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          {errors.name && <Text style={styles.error}>{errors.name}</Text>}

          <Input
            placeholder="Description (optional)"
            value={description}
            onChangeText={setDescription}
          />

          <Input
            placeholder="Sort order (optional)"
            value={sortOrder}
            onChangeText={setSortOrder}
            keyboardType="numeric"
          />
          {errors.sortOrder && <Text style={styles.error}>{errors.sortOrder}</Text>}

          <View style={styles.buttonRow}>
            <Button title="Cancel" onPress={onClose} variant="outline" disabled={isLoading} />
            <Button
              title={isEdit ? 'Save' : 'Create'}
              onPress={handleSubmit}
              variant="primary"
              disabled={isLoading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  wrapper: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  title: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 16 },
  error: { color: '#FF3B30', fontSize: 12, marginTop: 4, marginBottom: 12 },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
});
