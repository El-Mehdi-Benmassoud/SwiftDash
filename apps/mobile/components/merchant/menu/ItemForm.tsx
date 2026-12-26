import { Modal, View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import React from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import type { MenuCategory, MenuItem } from '@swiftdash/shared';

export interface ItemFormProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (data: {
    categoryId: string;
    name: string;
    price: number;
    description?: string;
    imageUrl?: string;
    sortOrder?: number;
  }) => void;
  initialData?: MenuItem | null;
  categories: MenuCategory[];
  isLoading?: boolean;
}

export function ItemForm({
  visible,
  onClose,
  onSubmit,
  initialData,
  categories,
  isLoading = false,
}: ItemFormProps) {
  const [categoryId, setCategoryId] = React.useState(
    initialData?.categoryId ?? categories[0]?.id ?? ''
  );
  const [name, setName] = React.useState(initialData?.name ?? '');
  const [price, setPrice] = React.useState(
    initialData?.price !== undefined ? String(initialData.price) : ''
  );
  const [description, setDescription] = React.useState(initialData?.description ?? '');
  const [imageUrl, setImageUrl] = React.useState(initialData?.imageUrl ?? '');
  const [sortOrder, setSortOrder] = React.useState(
    initialData?.sortOrder !== undefined ? String(initialData.sortOrder) : ''
  );
  const [openCategoryPicker, setOpenCategoryPicker] = React.useState(false);
  const [errors, setErrors] = React.useState<{
    categoryId?: string;
    name?: string;
    price?: string;
  }>({});

  const isEdit = !!initialData?.id;
  const selectedCategory = categories.find(c => c.id === categoryId);

  const validate = (): boolean => {
    const next: { categoryId?: string; name?: string; price?: string } = {};
    if (!categoryId) {
      next.categoryId = 'Please select a category';
    }
    if (!name.trim()) {
      next.name = 'Item name is required';
    }
    const priceValue = Number(price);
    if (!price || !Number.isFinite(priceValue) || priceValue <= 0) {
      next.price = 'Price must be greater than 0';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      categoryId,
      name: name.trim(),
      price: Number(price),
      description: description.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
      sortOrder: sortOrder ? Number(sortOrder) : undefined,
    });
  };

  const renderCategory = ({ item }: { item: MenuCategory }) => (
    <TouchableOpacity
      style={[styles.categoryOption, categoryId === item.id && styles.categoryOptionSelected]}
      onPress={() => {
        setCategoryId(item.id);
        setOpenCategoryPicker(false);
      }}
    >
      <Text style={[styles.optionText, categoryId === item.id && styles.optionTextSelected]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <Modal visible={visible} transparent onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} onPress={onClose} />
      <View style={styles.wrapper}>
        <View style={styles.card}>
          <Text style={styles.title}>{isEdit ? 'Edit Item' : 'New Item'}</Text>

          <View style={styles.fieldRow}>
            <TouchableOpacity
              style={styles.categoryButton}
              onPress={() => setOpenCategoryPicker(true)}
            >
              <Text style={styles.categoryLabel}>Category</Text>
              <Text style={styles.categoryValue}>
                {selectedCategory?.name ?? 'Select category'}
              </Text>
              <Text style={styles.pickerArrow}>▼</Text>
            </TouchableOpacity>
            {errors.categoryId && <Text style={styles.error}>{errors.categoryId}</Text>}
          </View>

          {openCategoryPicker && (
            <View style={styles.pickerPanel}>
              <FlatList
                data={categories}
                keyExtractor={item => item.id}
                renderItem={renderCategory}
                contentContainerStyle={styles.pickerListContent}
              />
            </View>
          )}

          <Input
            placeholder="Item name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          {errors.name && <Text style={styles.error}>{errors.name}</Text>}

          <Input
            placeholder="Price (e.g. 12.99)"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
          />
          {errors.price && <Text style={styles.error}>{errors.price}</Text>}

          <Input
            placeholder="Description (optional)"
            value={description}
            onChangeText={setDescription}
          />

          <Input placeholder="Image URL (optional)" value={imageUrl} onChangeText={setImageUrl} />

          <Input
            placeholder="Sort order (optional)"
            value={sortOrder}
            onChangeText={setSortOrder}
            keyboardType="numeric"
          />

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
  fieldRow: { alignItems: 'center', marginBottom: 14 },
  categoryButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
  },
  categoryLabel: { fontSize: 13, color: '#8E8E93', marginRight: 6 },
  categoryValue: { fontSize: 15, fontWeight: '600', color: '#000', flex: 1 },
  pickerArrow: { fontSize: 14, color: '#007AFF' },
  error: { color: '#FF3B30', fontSize: 12, marginTop: 4, marginBottom: 8 },
  pickerPanel: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  pickerListContent: { padding: 8 },
  categoryOption: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#f2f2f2' },
  categoryOptionSelected: { backgroundColor: '#eef4ff' },
  optionText: { fontSize: 15, color: '#000' },
  optionTextSelected: { color: '#007AFF', fontWeight: '600' },
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
});
