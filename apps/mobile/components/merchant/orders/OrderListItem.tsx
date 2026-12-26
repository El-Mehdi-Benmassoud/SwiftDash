import { ListItem, Badge } from '@/components/ui';
import { Order } from '@swiftdash/shared';

interface OrderListItemProps {
  order: Order;
  onPress: (orderId: string) => void;
}

const STATUS_VARIANT: Record<string, 'success' | 'warning' | 'danger' | 'info'> = {
  created: 'warning',
  confirmed: 'info',
  preparing: 'info',
  ready_for_pickup: 'success',
};

export function OrderListItem({ order, onPress }: OrderListItemProps) {
  return (
    <ListItem
      title={`Order #${order.id.slice(0, 8)}`}
      subtitle={`$${order.total.toFixed(2)}  •  ${order.createdAt.slice(0, 16)}`}
      rightElement={<Badge text={order.status} variant={STATUS_VARIANT[order.status] ?? 'info'} />}
      onPress={() => onPress(order.id)}
    />
  );
}
