import { useEffect, useState, useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Restaurant, MenuItem, MenuCategory, CartItem } from '@swiftdash/shared';

export default function RestaurantDetailScreen() {
  const { restaurantId } = useLocalSearchParams<{ restaurantId: string }>();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [cartItems_] = useState<CartItem[]>([]);
  const [, setShowCart] = useState(false);

  const loadRestaurantDetail = useCallback(async () => {
    setIsLoading(true);
    try {
      const [restaurantRes, categoriesRes, itemsRes] = await Promise.all([
        api.restaurants.get(restaurantId),
        api.menu.listCategories(restaurantId),
        api.menu.listItems({ restaurantId, availableOnly: false }),
      ]);
      setRestaurant(restaurantRes.data);
      setCategories(categoriesRes.data.content || []);
      setMenuItems(itemsRes.data.content || []);

      if (categoriesRes.data.content?.length > 0) {
        setSelectedCategory(categoriesRes.data.content[0].id);
      }
    } catch {
      Alert.alert('Error', 'Failed to load restaurant details');
    } finally {
      setIsLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadRestaurantDetail();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadRestaurantDetail]);

  const filteredCategories = categories.filter(c => c.isAvailable);
  const filteredItems = menuItems.filter(
    item => !selectedCategory || item.categoryId === selectedCategory
  );

  const hasItemsInCategory = (categoryId: string) =>
    menuItems.some(
      item => item.categoryId === categoryId && item.isAvailable && !item.isOutOfStock
    );

  const handleAddToCart = (item: MenuItem) => {
    if (item.isOutOfStock || !item.isAvailable) return;
    // TODO: Add to cart via API
    Alert.alert('Added to cart', `${item.name} added to cart`);
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading restaurant...</Text>
      </View>
    );
  }

  if (!restaurant) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Restaurant not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Restaurant Header */}
      <View style={styles.header}>
        {restaurant.imageUrl && (
          <Image source={{ uri: restaurant.imageUrl }} style={styles.headerImage} />
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.restaurantName}>{restaurant.name}</Text>
          <Text style={styles.restaurantCuisine}>
            {restaurant.cuisine} • ${restaurant.deliveryFee.toFixed(2)} delivery •{' '}
            {restaurant.avgPrepMin} min
          </Text>
          <View style={styles.restaurantMeta}>
            <Badge
              text={restaurant.isOnline ? 'Open' : 'Closed'}
              variant={restaurant.isOnline ? 'success' : 'danger'}
            />
            <Text style={styles.minOrder}>Min order: ${restaurant.minOrder.toFixed(2)}</Text>
          </View>
        </View>
      </View>

      {/* Category Tabs */}
      {filteredCategories.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {filteredCategories.map(category => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryTab,
                selectedCategory === category.id && styles.categoryTabActive,
                !hasItemsInCategory(category.id) && styles.categoryTabDisabled,
              ]}
              onPress={() => setSelectedCategory(category.id)}
              disabled={!hasItemsInCategory(category.id)}
            >
              <Text
                style={[
                  styles.categoryTabText,
                  selectedCategory === category.id && styles.categoryTabTextActive,
                  !hasItemsInCategory(category.id) && styles.categoryTabTextDisabled,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Menu Items */}
      {filteredCategories.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No categories available</Text>
        </View>
      ) : filteredItems.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No items available in this category</Text>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <Card style={styles.menuItemCard}>
              <View style={styles.menuItemContent}>
                {item.imageUrl && (
                  <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
                )}
                <View style={styles.itemDetails}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    {!item.isAvailable && <Badge text="Unavailable" variant="danger" />}
                    {item.isOutOfStock && <Badge text="Out of Stock" variant="warning" />}
                  </View>
                  <Text style={styles.itemDescription} numberOfLines={2}>
                    {item.description}
                  </Text>
                  <View style={styles.itemFooter}>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                    {item.isAvailable && !item.isOutOfStock && (
                      <Button
                        title="Add"
                        variant="primary"
                        onPress={() => handleAddToCart(item)}
                        style={styles.addButton}
                      />
                    )}
                  </View>
                </View>
              </View>
            </Card>
          )}
        />
      )}

      {/* Cart Footer */}
      {cartItems_.length > 0 && (
        <View style={styles.cartFooter}>
          <View style={styles.cartSummary}>
            <Text style={styles.cartItemCount}>{cartItems_.length} items</Text>
            <Text style={styles.cartTotal}>
              Total: $
              {cartItems_
                .reduce((sum: number, item: CartItem) => sum + item.unitPrice * item.quantity, 0)
                .toFixed(2)}
            </Text>
          </View>
          <Button
            title="View Cart & Checkout"
            variant="primary"
            onPress={() => setShowCart(true)}
          />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: '#8E8E93', fontSize: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  errorText: { fontSize: 18, color: '#FF3B30', textAlign: 'center' },
  contentContainer: { paddingBottom: 160 },
  header: { height: 280, backgroundColor: '#fff' },
  headerImage: { width: '100%', height: 200 },
  headerInfo: { padding: 16, backgroundColor: '#fff' },
  restaurantName: { fontSize: 24, fontWeight: 'bold', marginBottom: 4 },
  restaurantCuisine: { fontSize: 14, color: '#8E8E93', marginBottom: 8 },
  restaurantMeta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  minOrder: { fontSize: 14, color: '#8E8E93' },
  categoryScroll: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  categoryTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#fff',
  },
  categoryTabActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
  },
  categoryTabTextActive: { color: '#fff' },
  categoryTabTextDisabled: { color: '#8E8E93' },
  categoryTabDisabled: { opacity: 0.5 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyText: { fontSize: 16, color: '#8E8E93', textAlign: 'center' },
  menuItemCard: { marginHorizontal: 16, marginBottom: 12, backgroundColor: '#fff' },
  menuItemContent: { flexDirection: 'row', padding: 12, gap: 12 },
  itemImage: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#f0f0f0' },
  itemDetails: { flex: 1, gap: 4 },
  itemHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  itemName: { fontSize: 16, fontWeight: '600', flex: 1 },
  itemDescription: { fontSize: 14, color: '#8E8E93' },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  itemPrice: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  addButton: { paddingHorizontal: 16, paddingVertical: 6 },
  cartFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    padding: 16,
    paddingBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  cartSummary: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  cartItemCount: { fontSize: 16, color: '#8E8E93' },
  cartTotal: { fontSize: 20, fontWeight: 'bold', color: '#007AFF' },
});
