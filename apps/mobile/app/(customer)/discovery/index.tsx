import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';
import {
  View,
  Text,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Restaurant } from '@swiftdash/shared';
import {
  Button,
  Card,
  Badge,
  LoadingState,
  ErrorState,
  EmptyState,
} from '@/components/ui';
import { RestaurantCard } from '@/components/discovery/RestaurantCard';

const CUISINES = ['All', 'Italian', 'Chinese', 'Indian', 'Mexican', 'American'];

/**
 * Customer restaurant discovery (home) screen.
 *
 * - Lists restaurants via GET /restaurants with cuisine / isOnline filters
 * - Client-side search by restaurant name
 * - TanStack Query with 5-minute stale-while-revalidate
 * - Pull-to-refresh and error retry
 * - Loading / error / empty states from the ui-kit
 */
export default function DiscoveryHomeScreen() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [cuisine, setCuisine] = useState<string | undefined>(undefined);
  const [isOnline, setIsOnline] = useState<boolean | undefined>(undefined);

  const { data, isLoading, error, isFetching, refetch } = useQuery({
    queryKey: ['restaurants', 'list', { cuisine, isOnline }],
    queryFn: async () => {
      const response = await api.restaurants.list({ cuisine, isOnline });
      return response.data.content as Restaurant[];
    },
    staleTime: 5 * 60 * 1000, // 5-minute stale-while-revalidate
  });

  const restaurants = (data || []).filter(restaurant =>
    restaurant.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const onRefresh = useCallback(() => refetch(), [refetch]);

  const handleRestaurantPress = (restaurantId: string) => {
    router.push(`/(customer)/restaurants/${restaurantId}`);
  };

  const isCuisineAll = !cuisine;

  let listContent;
  if (isLoading) {
    listContent = <LoadingState />;
  } else if (error) {
    listContent = (
      <ErrorState
        message={error instanceof Error ? error.message : 'Failed to load restaurants'}
        onRetry={refetch}
        retryText="Retry"
      />
    );
  } else if (restaurants.length === 0) {
    listContent = <EmptyState message="No restaurants found matching your search." />;
  } else {
    listContent = (
      <FlatList
        data={restaurants}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <RestaurantCard restaurant={item} onPress={handleRestaurantPress} />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={onRefresh} />
        }
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover</Text>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants"
          value={searchText}
          onChangeText={setSearchText}
          clearButtonMode="while-editing"
          autoCapitalize="none"
          spellCheck={false}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Cuisine</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipScroll}
        >
          {CUISINES.map(label => {
            const selected = label === 'All' ? isCuisineAll : cuisine === label;
            return (
              <TouchableOpacity
                key={label}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => setCuisine(label === 'All' ? undefined : label)}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Availability</Text>
        <TouchableOpacity
          style={[styles.chip, isOnline === true && styles.chipSelected]}
          onPress={() => setIsOnline(isOnline === true ? undefined : true)}
        >
          <Text style={[styles.chipText, isOnline === true && styles.chipTextSelected]}>
            Online only
          </Text>
        </TouchableOpacity>
      </View>

      {listContent}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', marginHorizontal: 16, marginTop: 10, marginBottom: 10 },
  searchContainer: { marginHorizontal: 16, marginBottom: 12 },
  searchInput: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: '#111',
  },
  section: { marginHorizontal: 16, marginBottom: 10 },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#8E8E93', marginBottom: 6 },
  chipScroll: { paddingBottom: 6, gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    backgroundColor: '#fff',
  },
  chipSelected: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#007AFF' },
  chipTextSelected: { color: '#fff' },
  listContent: { paddingHorizontal: 12, paddingBottom: 16 },
});
