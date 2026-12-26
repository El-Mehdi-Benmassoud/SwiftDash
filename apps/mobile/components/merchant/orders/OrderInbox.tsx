import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { LoadingState, ErrorState } from '@/components/ui';
import { useMerchantOrders } from './useMerchantOrders';
import { useMerchantOrderWebSocket } from './useMerchantOrderWebSocket';
import { OrderList } from './OrderList';

export function OrderInbox() {
  const router = useRouter();
  const accessToken = useAuthStore(state => state.accessToken);
  const { orders, isLoading, isError, refetchInbox } = useMerchantOrders();

  // New orders and status changes are pushed via WS order.status.changed;
  // refresh the inbox so the list stays current without polling.
  useMerchantOrderWebSocket({
    accessToken,
    onOrderStatusChanged: () => {
      void refetchInbox();
    },
  });

  const onPress = (orderId: string) => {
    void router.push(`/(merchant)/orders/${orderId}`);
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (isError) {
    return (
      <View style={styles.errorWrapper}>
        <ErrorState
          message="Unable to load inbox. Tap to retry."
          onRetry={() => void refetchInbox()}
        />
      </View>
    );
  }

  return (
    <OrderList
      orders={orders}
      isLoading={false}
      isError={false}
      onRetry={() => void refetchInbox()}
      onPress={onPress}
    />
  );
}

const styles = StyleSheet.create({
  errorWrapper: { flex: 1 },
});
