import { useLocalSearchParams } from 'expo-router';
import { OrderDetail } from '@/components/merchant/orders';

export default function MerchantOrderDetailRoute() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  if (!orderId) {
    return null;
  }
  return <OrderDetail orderId={orderId} />;
}
