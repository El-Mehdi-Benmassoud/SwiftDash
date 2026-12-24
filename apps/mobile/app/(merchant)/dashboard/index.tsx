import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useWebSocket } from '@/hooks/useWebSocket';
import { Order, PaginatedOrders, Restaurant } from '@swiftdash/shared';
import { ErrorState, LoadingState } from '@/components/ui';
import { InboxSummary, RestaurantCard } from '@/components/merchant/dashboard';

const RESTAURANT_ID = 'restaurant-1';

const INBOX_STATUSES = [
  'created',
  'confirmed',
  'preparing',
  'ready_for_pickup',
  'out_for_delivery',
  'delivered',
  'cancelled',
] as const;

export default function MerchantDashboardScreen() {
  const queryClient = useQueryClient();

  const restaurantQuery = useQuery({
    queryKey: ['restaurant', 'detail', RESTAURANT_ID],
    queryFn: () =>
      api.restaurants.get(RESTAURANT_ID).then(res => res.data as Restaurant),
    enabled: !!RESTAURANT_ID,
  });

  const availabilityMutation = useMutation({
    mutationFn: (isOnline: boolean) =>
      api.restaurants.setAvailability(RESTAURANT_ID, isOnline).then(res => res.data),
    onMutate: async isOnline => {
      await queryClient.cancelQueries({ queryKey: ['restaurant', 'detail', RESTAURANT_ID] });
      const previous = queryClient.getQueryData<Restaurant>([
        'restaurant',
        'detail',
        RESTAURANT_ID,
      ]);
      queryClient.setQueryData<Restaurant>(['restaurant', 'detail', RESTAURANT_ID], old =>
        old ? { ...old, isOnline } : undefined,
      );
      return { previous };
    },
    onError: (_err, _isOnline, context) => {
      queryClient.setQueryData(
        ['restaurant', 'detail', RESTAURANT_ID],
        context?.previous,
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurant', 'detail', RESTAURANT_ID] });
    },
  });

  const ordersQuery = useQuery({
    queryKey: ['orders', 'inbox', RESTAURANT_ID],
    queryFn: () => api.orders.list({}).then(res => res.data as PaginatedOrders),
  });

  const refreshInbox = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ['orders', 'inbox', RESTAURANT_ID] });
  }, [queryClient, RESTAURANT_ID]);

  useWebSocket({ onOrderStatusUpdate: refreshInbox });

  const restaurant = restaurantQuery.data;
  const isOnline = restaurant?.isOnline ?? false;
  const isToggling = availabilityMutation.isPending;

  const orders: Order[] = ordersQuery.data?.content || [];
  const counts = INBOX_STATUSES.reduce<Record<string, number>>(
    (acc, status) => ({ ...acc, [status]: orders.filter(o => o.status === status).length }),
    {},
  );
  const totalOrders = orders.length;

  if (restaurantQuery.isLoading || ordersQuery.isLoading) {
    return <LoadingState />;
  }

  if (restaurantQuery.isError || ordersQuery.isError) {
    return (
      <View style={styles.errorWrapper}>
        <ErrorState
          message="Failed to load dashboard. Please try again."
          onRetry={() => {
            void restaurantQuery.refetch();
            void ordersQuery.refetch();
          }}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <RestaurantCard
        restaurant={restaurant ?? null}
        isOnline={isOnline}
        isToggling={isToggling}
        onToggle={() => availabilityMutation.mutate(!isOnline)}
      />
      <InboxSummary total={totalOrders} counts={counts} statuses={INBOX_STATUSES} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16, gap: 16, alignItems: 'stretch' },
  errorWrapper: { flex: 1 },
});
