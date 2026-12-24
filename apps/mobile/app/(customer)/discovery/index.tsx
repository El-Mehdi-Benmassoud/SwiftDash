import { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TextInput,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/LoadingState';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { Restaurant } from '@swiftdash/shared';

export default function DiscoveryScreen() {
  const [query, setQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState<string | null>(null);
  const [isOnlineFilter, setIsOnlineFilter] = useState<boolean | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const {
    data: allRestaurants,
    isLoading,
    error,
    refetch,
  } = useQuery<Restaurant[]>({
    queryKey: ['restaurants', 'list', cuisineFilter, isOnlineFilter],
    queryFn: async () => {
      const res = await api.restaurants.list({
        page: 1,
        size: 50,
        cuisine: cuisineFilter || undefined,
        isOnline: isOnlineFilter === null ? undefined : isOnlineFilter,
      });
      return (res.data?.content || res.data || []) as Restaurant[];
    },
    staleTime: 5 * 60 * 1000,
  });

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refetch();
    setIsRefreshing(false);
  }, [refetch]);

  const filteredRestaurants = (allRestaurants || []).filter((r: Restaurant) => {
    const matchesQuery =
      !query ||
      r.name.toLowerCase().includes(query.toLowerCase()) ||
      r.cuisine.toLowerCase().includes(query.toLowerCase());
    const matchesCuisine = !cuisineFilter || r.cuisine === cuisineFilter;
    const matchesOnline = isOnlineFilter === null || r.isOnline === isOnlineFilter;
    return matchesQuery && matchesCuisine && matchesOnline;
  });

  const cuisines = Array.from(new Set((allRestaurants || []).map((r: Restaurant) => r.cuisine)));

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState
          message="Failed to load restaurants. Please try again."
          onRetry={handleRefresh}
        />
      </View>
    );
  }

  if (filteredRestaurants.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState message="No restaurants found" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.searchBarContainer}>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants"
            value={query}
            onChangeText={setQuery}
          />
          <TouchableOpacity style={styles.clearButton} onPress={() => setQuery('')}>
            <Text style={styles.clearText}>×</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterChip, cuisineFilter === null && styles.filterChipActive]}
          onPress={() => setCuisineFilter(null)}
        >
          <Text style={[styles.filterText, cuisineFilter === null && styles.filterTextActive]}>
            All cuisines
          </Text>
        </TouchableOpacity>
        {cuisines.map(cuisine => (
          <TouchableOpacity
            key={cuisine}
            style={[styles.filterChip, cuisineFilter === cuisine && styles.filterChipActive]}
            onPress={() => setCuisineFilter(cuisineFilter === cuisine ? null : cuisine)}
          >
            <Text style={[styles.filterText, cuisineFilter === cuisine && styles.filterTextActive]}>
              {cuisine}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          style={[styles.filterChip, isOnlineFilter === true && styles.filterChipActive]}
          onPress={() => setIsOnlineFilter(isOnlineFilter === true ? null : true)}
        >
          <Text style={[styles.filterText, isOnlineFilter === true && styles.filterTextActive]}>
            Online only
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredRestaurants}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.restaurantRow}
            onPress={() => {
              // Navigation to restaurant detail handled by parent
            }}
          >
            <Card style={styles.card}>
              <View style={styles.cardContent}>
                {item.imageUrl && (
                  <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
                )}
                <View style={styles.itemDetails}>
                  <View style={styles.itemHeader}>
                    <Text style={styles.restaurantName}>{item.name}</Text>
                    <Badge
                      text={item.isOnline ? 'Online' : 'Closed'}
                      variant={item.isOnline ? 'success' : 'danger'}
                    />
                  </View>
                  <Text style={styles.restaurantCuisine}>
                    {item.cuisine} • ${item.deliveryFee.toFixed(2)} delivery
                  </Text>
                  <Text style={styles.restaurantPrep}>{item.avgPrepMin} min prep</Text>
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        )}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16 },
  searchBarContainer: { marginBottom: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    flex: 1,
    color: '#111',
    fontSize: 16,
  },
  clearButton: { marginLeft: 8 },
  clearText: { color: '#8E8E93', fontSize: 18 },
  filterRow: { flexDirection: 'row', marginBottom: 16 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#fff',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  filterText: { fontSize: 13, color: '#007AFF' },
  filterTextActive: { color: '#fff' },
  restaurantRow: { marginBottom: 12 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12 },
  cardContent: { flexDirection: 'row', gap: 12 },
  itemImage: { width: 80, height: 80, borderRadius: 8, backgroundColor: '#f0f0f0' },
  itemDetails: { flex: 1, gap: 4 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  restaurantName: { fontSize: 18, fontWeight: '700', color: '#111' },
  restaurantCuisine: { fontSize: 14, color: '#8E8E93' },
  restaurantPrep: { fontSize: 14, color: '#007AFF' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
