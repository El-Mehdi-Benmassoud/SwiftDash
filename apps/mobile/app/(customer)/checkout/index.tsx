import { useEffect, useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { useCheckout } from '@/lib/api/hooks';
import { useAuthStore } from '@/store/auth';
import { useCartStore } from '@/store/cart/cart';
import type { CheckoutRequest } from '@swiftdash/shared';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { EmptyState } from '@/components/ui/EmptyState';
import { DeliveryAddressSection } from '@/components/checkout/DeliveryAddressSection';
import { PaymentMethodSection } from '@/components/checkout/PaymentMethodSection';
import { PromoCodeSection } from '@/components/checkout/PromoCodeSection';
import { OrderTotalSection } from '@/components/checkout/OrderTotalSection';
import { PlaceOrderButton } from '@/components/checkout/PlaceOrderButton';
import { RetryPaymentUI } from '@/components/payment/RetryPaymentUI';

interface CheckoutErrorData {
  message?: string;
  details?: {
    orderId?: string;
    outOfStockItemIds?: string[];
  };
}

interface CheckoutErrorResponse {
  response?: {
    status?: number;
    data?: CheckoutErrorData;
  };
}

export default function CheckoutScreen() {
  const router = useRouter();
  const accessToken = useAuthStore(state => state.accessToken);

  const {
    subtotal,
    tax,
    tip,
    deliveryFee,
    itemCount,
    checkoutBlocked,
    setTip,
    clear: clearCart,
    hydrated,
  } = useCartStore();

  const checkoutMutation = useCheckout();

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethodId, setPaymentMethodId] = useState('pm_card');
  const [promoCode, setPromoCode] = useState('');
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [promoValid, setPromoValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [failedOrderId, setFailedOrderId] = useState<string | null>(null);
  const [failureReason, setFailureReason] = useState<string | null>(null);

  const isSubmitting = checkoutMutation.isPending;

  // Order total after applying the promo discount.
  const orderTotal = Math.max(0, subtotal + tax + tip + deliveryFee - promoDiscount);

  // Listen for payment failures pushed over WebSocket (payment.failed /
  // order.payment_failed). Mirrors the cart screen's raw WebSocket pattern.
  useEffect(() => {
    if (!accessToken) return;
    const wsUrl = process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8080/ws';
    const ws = new WebSocket(`${wsUrl}?token=${encodeURIComponent(accessToken)}`);

    ws.onmessage = event => {
      try {
        const message = JSON.parse(event.data);
        if (message?.type === 'payment.failed') {
          const payload = message.payload as { orderId?: string; reason?: string };
          setPaymentFailed(true);
          setFailedOrderId(payload.orderId ?? null);
          setFailureReason(payload.reason ?? 'Payment failed');
        } else if (message?.type === 'order.status') {
          const payload = message.payload as { orderId?: string; status?: string };
          if (payload.status === 'payment_failed') {
            setPaymentFailed(true);
            setFailedOrderId(payload.orderId ?? null);
            setFailureReason('Order payment failed');
          }
        }
      } catch {
        // Ignore malformed WebSocket messages.
      }
    };

    return () => {
      ws.close();
    };
  }, [accessToken]);

  const validatePromo = useCallback(async () => {
    if (!promoCode.trim()) {
      setPromoValid(null);
      setPromoDiscount(0);
      return;
    }
    // POST /promotions/validate is admin-scoped in the frozen contract, so the
    // customer checkout degrades gracefully: attempt server validation when
    // available, otherwise accept the promo code optimistically and apply it
    // via CheckoutRequest.promoCode at checkout time.
    try {
      const res = await api.admin.validatePromotion(promoCode.trim(), orderTotal);
      if (res.data?.valid) {
        setPromoDiscount(res.data.discount ?? 0);
        setPromoValid(true);
        setError(null);
      } else {
        setPromoValid(false);
        setError('Promo code is not valid for this order.');
      }
    } catch {
      // Degraded mode: accept the promo code without a server-backed discount.
      setPromoValid(true);
      setPromoDiscount(0);
    }
  }, [promoCode, orderTotal]);

  const handleApplyPromo = useCallback(() => {
    void validatePromo();
  }, [validatePromo]);

  const handleConflict = useCallback(
    (data: CheckoutErrorData | undefined) => {
      const outOfStockIds: string[] = data?.details?.outOfStockItemIds ?? [];
      const message =
        data?.message ||
        'Unable to place order. The cart may have changed or an item is out of stock.';

      setError(message);

      Alert.alert('Checkout conflict', message, [
        {
          text: 'Remove out-of-stock items',
          onPress: () => {
            outOfStockIds.forEach((id: string) => void api.cart.removeItem(id));
          },
        },
        {
          text: 'Go to cart to edit',
          onPress: () => router.replace('/(customer)/cart'),
          style: 'cancel',
        },
      ]);
    },
    [router]
  );

  const handlePlaceOrder = useCallback(async () => {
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
    if (!deliveryAddress.trim()) {
      setError('Please enter a delivery address.');
      return;
    }

    setError(null);
    setPaymentFailed(false);

    const idempotencyKey = `checkout-${Math.random().toString(36).slice(2)}-${Date.now()}`;

    const request: CheckoutRequest = {
      idempotencyKey,
      deliveryAddress: deliveryAddress.trim(),
      tip,
      promoCode: promoCode.trim() || undefined,
      paymentMethodId,
    };

    try {
      await checkoutMutation.mutateAsync(request);
      // Order created (status=created); Saga reserves payment server-side and
      // clears the cart. Clear local cart state and navigate to orders.
      await clearCart();
      router.replace('/(customer)/orders');
    } catch (err) {
      const response = (err as CheckoutErrorResponse)?.response;
      const status = response?.status;
      const data = response?.data;
      if (status === 409) {
        handleConflict(data);
      } else if (status === 402) {
        setPaymentFailed(true);
        setFailedOrderId(data?.details?.orderId ?? null);
        setFailureReason(data?.message ?? 'Payment failed');
      } else {
        setError(data?.message ?? (err as Error).message ?? 'Checkout failed. Please try again.');
      }
    } finally {
      // Intentionally do not reset paymentFailed here: the 402 payment-failed
      // state set in the catch block must survive so the retry-payment UI can
      // be shown. PaymentFailed is reset at the start of each submit attempt.
    }
  }, [
    checkoutBlocked,
    itemCount,
    deliveryAddress,
    tip,
    promoCode,
    paymentMethodId,
    checkoutMutation,
    clearCart,
    router,
    handleConflict,
  ]);

  const handleRetryPayment = useCallback(() => {
    setPaymentFailed(false);
    setFailedOrderId(null);
    setFailureReason(null);
    setError(null);
    void handlePlaceOrder();
  }, [handlePlaceOrder]);

  const handleDismissPaymentFailure = useCallback(() => {
    setPaymentFailed(false);
    setFailedOrderId(null);
    setFailureReason(null);
  }, []);

  if (!hydrated) {
    return <LoadingState />;
  }

  if (itemCount === 0) {
    return (
      <View style={styles.emptyContainer}>
        <EmptyState message="Your cart is empty. Add items before checking out." />
        <Button
          title="Go to cart"
          onPress={() => router.replace('/(customer)/cart')}
          variant="primary"
        />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {error && (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{error}</Text>
          <Button title="Retry" onPress={handlePlaceOrder} variant="outline" />
        </View>
      )}

      {paymentFailed && (
        <RetryPaymentUI
          orderId={failedOrderId}
          reason={failureReason}
          onRetry={handleRetryPayment}
          onDismiss={handleDismissPaymentFailure}
        />
      )}

      {!paymentFailed && (
        <>
          <DeliveryAddressSection value={deliveryAddress} onChangeText={setDeliveryAddress} />
          <PaymentMethodSection value={paymentMethodId} onValueChange={setPaymentMethodId} />
          <OrderTotalSection
            subtotal={subtotal}
            deliveryFee={deliveryFee}
            tax={tax}
            tip={tip}
            discount={promoDiscount}
            total={orderTotal}
            itemCount={itemCount}
            onTipChange={setTip}
          />
          <PromoCodeSection
            value={promoCode}
            onChangeText={setPromoCode}
            onApply={handleApplyPromo}
            discount={promoDiscount}
            valid={promoValid}
            applying={isSubmitting}
          />
          <PlaceOrderButton
            onPress={handlePlaceOrder}
            disabled={itemCount === 0 || checkoutBlocked || !deliveryAddress.trim() || isSubmitting}
            loading={isSubmitting}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { paddingBottom: 24 },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#FDEDEC',
    borderRadius: 8,
  },
  errorText: {
    fontSize: 14,
    color: '#FF3B30',
    flex: 1,
    textAlign: 'center',
  },
});
