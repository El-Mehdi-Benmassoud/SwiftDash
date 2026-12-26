import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { useCallback, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { MenuCategory, MenuItem } from '@swiftdash/shared';
import { LoadingState, ErrorState, EmptyState } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { CategoryList, ItemList, CategoryForm, ItemForm } from '@/components/merchant/menu';

const RESTAURANT_ID = 'restaurant-1';

function contentOf<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data;
  return (data as { content?: T[] })?.content ?? [];
}

export default function MerchantMenuScreen() {
  const queryClient = useQueryClient();

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(null);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  // -------- Queries --------

  const categoriesQuery = useQuery({
    queryKey: ['menu', 'categories', RESTAURANT_ID],
    queryFn: () =>
      api.menu.listCategories(RESTAURANT_ID).then(res => contentOf<MenuCategory>(res.data)),
    enabled: !!RESTAURANT_ID,
  });

  const itemsQuery = useQuery({
    queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
    queryFn: () =>
      api.menu
        .listItems({ restaurantId: RESTAURANT_ID })
        .then(res => contentOf<MenuItem>(res.data)),
  });

  // -------- Category mutations (optimistic + rollback) --------

  const createCategoryMutation = useMutation({
    mutationFn: (data: { name: string; description?: string; sortOrder?: number }) =>
      api.menu
        .createCategory({ restaurantId: RESTAURANT_ID, ...data })
        .then(res => res.data as MenuCategory),
    onMutate: async newCategory => {
      await queryClient.cancelQueries({ queryKey: ['menu', 'categories', RESTAURANT_ID] });
      const previous =
        queryClient.getQueryData<MenuCategory[]>(['menu', 'categories', RESTAURANT_ID]) ?? [];
      const optimistic: MenuCategory = {
        id: `pending-${Date.now()}`,
        restaurantId: RESTAURANT_ID,
        ...newCategory,
        isAvailable: true,
        sortOrder: newCategory.sortOrder ?? 0,
      };
      queryClient.setQueryData<MenuCategory[]>(['menu', 'categories', RESTAURANT_ID], old =>
        (old ?? []).concat(optimistic)
      );
      return { previous };
    },
    onError: (_err, _data, context) => {
      queryClient.setQueryData(['menu', 'categories', RESTAURANT_ID], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', 'categories', RESTAURANT_ID] });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { name?: string; description?: string; sortOrder?: number };
    }) => api.menu.updateCategory(id, data).then(res => res.data as MenuCategory),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['menu', 'categories', RESTAURANT_ID] });
      const previous =
        queryClient.getQueryData<MenuCategory[]>(['menu', 'categories', RESTAURANT_ID]) ?? [];
      queryClient.setQueryData<MenuCategory[]>(['menu', 'categories', RESTAURANT_ID], old =>
        (old ?? []).map(cat => (cat.id === id ? { ...cat, ...data } : cat))
      );
      return { previous };
    },
    onError: (_err, _data, context) => {
      queryClient.setQueryData(['menu', 'categories', RESTAURANT_ID], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', 'categories', RESTAURANT_ID] });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) => api.menu.deleteCategory(id).then(() => id),
    onMutate: async id => {
      await queryClient.cancelQueries({ queryKey: ['menu', 'categories', RESTAURANT_ID] });
      const previous =
        queryClient.getQueryData<MenuCategory[]>(['menu', 'categories', RESTAURANT_ID]) ?? [];
      queryClient.setQueryData<MenuCategory[]>(['menu', 'categories', RESTAURANT_ID], old =>
        (old ?? []).filter(cat => cat.id !== id)
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(['menu', 'categories', RESTAURANT_ID], context?.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['menu', 'categories', RESTAURANT_ID] });
    },
  });

  // -------- Item mutations (optimistic + rollback) --------

  const createItemMutation = useMutation({
    mutationFn: (data: {
      categoryId: string;
      name: string;
      price: number;
      description?: string;
      imageUrl?: string;
      sortOrder?: number;
    }) => api.menu.createItem(data).then(res => res.data as MenuItem),
    onMutate: async newItem => {
      await queryClient.cancelQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
      const previous =
        queryClient.getQueryData<MenuItem[]>(['menu', 'items', { restaurantId: RESTAURANT_ID }]) ??
        [];
      const optimistic: MenuItem = {
        id: `pending-${Date.now()}`,
        categoryId: newItem.categoryId,
        name: newItem.name,
        description: newItem.description ?? '',
        price: newItem.price,
        imageUrl: newItem.imageUrl,
        isAvailable: true,
        isOutOfStock: false,
        sortOrder: newItem.sortOrder ?? 0,
      };
      queryClient.setQueryData<MenuItem[]>(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        old => (old ?? []).concat(optimistic)
      );
      return { previous };
    },
    onError: (_err, _data, context) => {
      queryClient.setQueryData(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        context?.previous
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        name?: string;
        price?: number;
        description?: string;
        imageUrl?: string;
        sortOrder?: number;
      };
    }) => api.menu.updateItem(id, data).then(res => res.data as MenuItem),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
      const previous =
        queryClient.getQueryData<MenuItem[]>(['menu', 'items', { restaurantId: RESTAURANT_ID }]) ??
        [];
      queryClient.setQueryData<MenuItem[]>(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        old => (old ?? []).map(item => (item.id === id ? { ...item, ...data } : item))
      );
      return { previous };
    },
    onError: (_err, _data, context) => {
      queryClient.setQueryData(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        context?.previous
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (id: string) => api.menu.deleteItem(id).then(() => id),
    onMutate: async id => {
      await queryClient.cancelQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
      const previous =
        queryClient.getQueryData<MenuItem[]>(['menu', 'items', { restaurantId: RESTAURANT_ID }]) ??
        [];
      queryClient.setQueryData<MenuItem[]>(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        old => (old ?? []).filter(item => item.id !== id)
      );
      return { previous };
    },
    onError: (_err, _id, context) => {
      queryClient.setQueryData(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        context?.previous
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
    },
  });

  const setItemAvailabilityMutation = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      api.menu.setAvailability(id, isAvailable).then(res => res.data as MenuItem),
    onMutate: async ({ id, isAvailable }) => {
      await queryClient.cancelQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
      const previous =
        queryClient.getQueryData<MenuItem[]>(['menu', 'items', { restaurantId: RESTAURANT_ID }]) ??
        [];
      queryClient.setQueryData<MenuItem[]>(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        old =>
          (old ?? []).map(item =>
            item.id === id ? { ...item, isAvailable, isOutOfStock: !isAvailable } : item
          )
      );
      return { previous };
    },
    onError: (_err, _data, context) => {
      queryClient.setQueryData(
        ['menu', 'items', { restaurantId: RESTAURANT_ID }],
        context?.previous
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['menu', 'items', { restaurantId: RESTAURANT_ID }],
      });
    },
  });

  // -------- Handlers --------

  const handleCategorySubmit = async (data: {
    name: string;
    description?: string;
    sortOrder?: number;
  }) => {
    setError(null);
    try {
      if (editingCategory) {
        await updateCategoryMutation.mutateAsync({
          id: editingCategory.id,
          data,
        });
      } else {
        await createCategoryMutation.mutateAsync(data);
      }
      setShowCategoryForm(false);
      setEditingCategory(null);
    } catch (error: any) {
      setError(error?.response?.data?.message || 'Failed to save category. Please try again.');
    }
  };

  const handleItemSubmit = async (data: {
    categoryId: string;
    name: string;
    price: number;
    description?: string;
    imageUrl?: string;
    sortOrder?: number;
  }) => {
    setError(null);
    try {
      if (editingItem) {
        const { name, price, description, imageUrl, sortOrder } = data;
        await updateItemMutation.mutateAsync({
          id: editingItem.id,
          data: { name, price, description, imageUrl, sortOrder },
        });
      } else {
        await createItemMutation.mutateAsync(data);
      }
      setShowItemForm(false);
      setEditingItem(null);
    } catch (error: any) {
      setError(error?.response?.data?.message || 'Failed to save item. Please try again.');
    }
  };

  const handleDeleteCategory = async (id: string) => {
    setError(null);
    try {
      await deleteCategoryMutation.mutateAsync(id);
    } catch (error: any) {
      if (error?.response?.status === 409) {
        setError('Cannot delete this category: it is referenced by existing orders.');
      } else {
        setError('Failed to delete category. Please try again.');
      }
    }
  };

  const handleDeleteItem = async (id: string) => {
    setError(null);
    try {
      await deleteItemMutation.mutateAsync(id);
    } catch (error: any) {
      if (error?.response?.status === 409) {
        setError('Cannot delete this item: it is referenced by existing orders.');
      } else {
        setError('Failed to delete item. Please try again.');
      }
    }
  };

  const handleToggleItem = async (item: MenuItem) => {
    setError(null);
    try {
      await setItemAvailabilityMutation.mutateAsync({
        id: item.id,
        isAvailable: !item.isAvailable,
      });
    } catch {
      setError('Failed to update availability. Please try again.');
    }
  };

  const categories = categoriesQuery.data ?? [];
  const items = itemsQuery.data ?? [];

  if (categoriesQuery.isLoading || itemsQuery.isLoading) {
    return <LoadingState />;
  }

  if (categoriesQuery.isError || itemsQuery.isError) {
    return (
      <View style={styles.errorWrapper}>
        <ErrorState
          message="Failed to load menu. Please try again."
          onRetry={() => {
            void categoriesQuery.refetch();
            void itemsQuery.refetch();
            setError(null);
          }}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <Text style={styles.title}>Menu Management</Text>
        <Text style={styles.subtitle}>Restaurant: {RESTAURANT_ID}</Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Dismiss" onPress={clearError} variant="outline" />
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Categories</Text>
        {categories.length === 0 ? (
          <EmptyState message="No categories yet. Add your first category." />
        ) : (
          <CategoryList
            categories={categories}
            onEdit={cat => {
              setEditingCategory(cat);
              setShowCategoryForm(true);
            }}
            onDelete={handleDeleteCategory}
          />
        )}
        <Button
          title="+ Add Category"
          onPress={() => {
            setEditingCategory(null);
            setShowCategoryForm(true);
          }}
          variant="primary"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Items</Text>
        {items.length === 0 ? (
          <EmptyState message="No items yet. Add your first item." />
        ) : (
          <ItemList
            items={items}
            onEdit={item => {
              setEditingItem(item);
              setShowItemForm(true);
            }}
            onDelete={handleDeleteItem}
            onToggle={handleToggleItem}
          />
        )}
        <Button
          title="+ Add Item"
          onPress={() => {
            setEditingItem(null);
            setShowItemForm(true);
          }}
          variant="primary"
        />
      </View>

      <CategoryForm
        key={editingCategory?.id ?? 'new'}
        visible={showCategoryForm}
        onClose={() => {
          setShowCategoryForm(false);
          setEditingCategory(null);
          setError(null);
        }}
        onSubmit={handleCategorySubmit}
        initialData={editingCategory}
        isLoading={createCategoryMutation.isPending || updateCategoryMutation.isPending}
      />
      <ItemForm
        key={editingItem?.id ?? 'new'}
        visible={showItemForm}
        onClose={() => {
          setShowItemForm(false);
          setEditingItem(null);
          setError(null);
        }}
        onSubmit={handleItemSubmit}
        initialData={editingItem}
        categories={categories}
        isLoading={
          createItemMutation.isPending ||
          updateItemMutation.isPending ||
          setItemAvailabilityMutation.isPending
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16, gap: 12 },
  header: { marginBottom: 12 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#8E8E93' },
  section: { marginBottom: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  errorWrapper: { flex: 1 },
  errorBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FDECEA',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  errorText: { fontSize: 14, color: '#FF3B30', flex: 1 },
});
