import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Order, PaginatedOrders } from '@swiftdash/shared';

/** The merchant's restaurant. In MVP this is a single known restaurant. */
export const RESTAURANT_ID = 'restaurant-1';

/** Statuses that belong in the merchant inbox (new / actively being prepared). */
export const INBOX_STATUSES = ['created', 'confirmed'] as const;

export type InboxStatus = (typeof INBOX_STATUSES)[number];

const INBOX_QUERY_KEY = ['merchant', 'orders', 'inbox'];

export function useMerchantOrders() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: INBOX_QUERY_KEY,
    queryFn: async () => {
      // Note: the merchant's restaurant is resolved server-side by role-scoping
      // (MERCHANT -> own restaurant's orders). The generated client does not
      // expose a restaurantId query param, so we filter statuses client-side.
      const { data } = await api.orders.list({});
      const paginated = data as PaginatedOrders;
      return paginated.content.filter((order: Order) =>
        INBOX_STATUSES.includes(order.status as InboxStatus)
      );
    },
  });

  const refetchInbox = () => {
    void queryClient.invalidateQueries({ queryKey: INBOX_QUERY_KEY });
  };

  return {
    ...query,
    orders: query.data ?? [],
    refetchInbox,
  };
}
