import { useEffect, useCallback } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@swiftdash/shared/store/auth';
import type { Cart } from '@swiftdash/shared';
import { useCartStore } from '@/store/cart/cart';
import { CartList } from '@/components/cart/CartList';
import { CartSummary } from '@/components/cart/CartSummary';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';

export default function CartScreen() {
  const router = useRouter();
  const accessToken = useAuthStore(state => state.accessToken);

  const {
    items,
    subtotal,
    tax,
    tip,
    total,
    deliveryFee,
    itemCount,
    status,
    checkoutBlocked,
    outOfStockItemIds,
    updateItem,
    removeItem,
    setNotes,
    setTip,
    handleOutOfStockEvent,
    clear,
  } = useCartStore();

  const {
    data: serverCart,
    isLoading: isQueryLoading,
    error: queryError,
    refetch,
  } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const res = await api.cart.get();
      return res.data as Cart;
    },
    staleTime: 0,
  });

  useEffect(() => {
    if (serverCart) {
      useCartStore.getState().setCartFromServer(serverCart as unknown as Cart);
    }
  }, [serverCart]);

  useEffect(() => {
    if (!accessToken) return;
    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    const ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(accessToken)}`);

    ws.onmessage = event => {
      try {
        const message = JSON.parse(event.data);
        if (message?.type === 'outofstock.item') {
          const payload = message.payload as { menuItemId: string; isOutOfStock: boolean };
          handleOutOfStockEvent(payload.menuItemId, payload.isOutOfStock);
        }
      } catch {
        // Ignore malformed WebSocket messages.
      }
    };

    return () => {
      ws.close();
    };
  }, [accessToken, handleOutOfStockEvent]);

  const outOfStockCount = items.filter(item => outOfStockItemIds.includes(item.menuItemId)).length;

  const handleQuantityChange = useCallback(
    (itemId: string, quantity: number) => {
      void updateItem(itemId, quantity);
    },
    [updateItem]
  );

  const handleNotesChange = useCallback(
    (itemId: string, notes: string) => {
      setNotes(itemId, notes);
    },
    [setNotes]
  );

  const handleRemove = useCallback(
    (itemId: string) => {
      void removeItem(itemId);
    },
    [removeItem]
  );

  const handleCheckout = useCallback(async () => {
    if (checkoutBlocked) {
      Alert.alert(
        'Checkout blocked',
        'One or more items in your cart are out of stock. Resolve before checking out.'
      );
      return;
    }
    if (itemCount === 0) {
      Alert.alert('Empty cart', 'Add items before checking out.');
      return;
    }
    try {
      await api.cart.checkout({
        idempotencyKey: `checkout-${Date.now()}`,
        deliveryAddress: 'Customer address',
        tip,
        paymentMethodId: 'pm_stub',
      });
      await clear();
      router.replace('/(customer)/orders');
    } catch {
      Alert.alert('Checkout failed', 'Please try again.');
    }
  }, [checkoutBlocked, itemCount, tip, clear, router]);

  if (isQueryLoading && items.length === 0) {
    return <LoadingState />;
  }

  if (queryError && items.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <ErrorState
          message={queryError instanceof Error ? queryError.message : 'Failed to load cart'}
          onRetry={refetch}
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.header}>
        <CartList
          items={items}
          outOfStockItemIds={outOfStockItemIds}
          onQuantityChange={handleQuantityChange}
          onNotesChange={handleNotesChange}
          onRemove={handleRemove}
        />
      </View>
      <CartSummary
        subtotal={subtotal}
        deliveryFee={deliveryFee}
        tax={tax}
        tip={tip}
        total={total}
        itemCount={itemCount}
        checkoutBlocked={checkoutBlocked}
        outOfStockCount={outOfStockCount}
        onTipChange={setTip}
        onCheckout={handleCheckout}
        checkoutDisabled={itemCount === 0 || status === 'syncing'}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { paddingBottom: 24 },
  header: { paddingHorizontal: 16 },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
});
