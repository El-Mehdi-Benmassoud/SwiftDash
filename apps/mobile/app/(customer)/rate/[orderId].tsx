import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { StarRatingPicker } from '@/components/ratings';
import type { Order } from '@swiftdash/shared';

/** Statuses at which a customer is allowed to rate an order (frozen contract gate). */
const RATABLE_STATUSES = ['delivered', 'completed'];

export default function RateOrderScreen() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  const router = useRouter();

  const [orderRating, setOrderRating] = useState<number | undefined>(undefined);
  const [driverRating, setDriverRating] = useState<number | undefined>(undefined);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const {
    data: order,
    isLoading,
    error,
    refetch,
  } = useQuery<Order>({
    queryKey: ['orders', 'detail', orderId],
    queryFn: async () => {
      if (!orderId) {
        throw new Error('Missing order id');
      }
      const res = await api.orders.get(orderId);
      return res.data as Order;
    },
    enabled: !!orderId,
  });

  const eligible = !!order && RATABLE_STATUSES.includes(order.status);
  const canSubmit = eligible && orderRating != null && driverRating != null && !submitting;

  const onSubmit = useCallback(async () => {
    if (!orderId) {
      return;
    }
    // Contract validation: both ratings must be integers between 1 and 5.
    if (orderRating == null || driverRating == null) {
      setSubmitError('Please rate both the order and the driver from 1 to 5 stars.');
      return;
    }
    if (
      !Number.isInteger(orderRating) ||
      !Number.isInteger(driverRating) ||
      orderRating < 1 ||
      orderRating > 5 ||
      driverRating < 1 ||
      driverRating > 5
    ) {
      setSubmitError('Please rate both the order and the driver from 1 to 5 stars.');
      return;
    }

    setSubmitError(null);
    setSubmitting(true);
    try {
      await api.orders.rate(orderId, {
        orderRating,
        driverRating,
        comment: comment || undefined,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      let message = 'Failed to submit rating. Please try again.';
      if (
        err != null &&
        typeof err === 'object' &&
        'response' in err &&
        (err as { response?: { data?: { message?: unknown } } }).response?.data?.message != null
      ) {
        message = String(
          (err as { response?: { data?: { message?: unknown } } }).response?.data?.message
        );
      }
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  }, [comment, orderId, orderRating, driverRating]);

  const handleBack = () => {
    router.replace('/(customer)/orders');
  };

  if (!orderId) {
    return null;
  }

  if (isLoading) {
    return <LoadingState />;
  }

  if (error) {
    return (
      <ErrorState message="Failed to load order. Please try again." onRetry={() => refetch()} />
    );
  }

  if (!order) {
    return null;
  }

  if (submitted) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        testID="rate-screen-submitted"
      >
        <Card style={styles.card}>
          <Text style={styles.title}>Rating submitted</Text>
          <Text style={styles.message}>Thank you for rating your order and driver.</Text>
        </Card>
        <Button title="Back to orders" variant="primary" onPress={handleBack} />
      </ScrollView>
    );
  }

  if (!eligible) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
        testID="rate-screen-gated"
      >
        <Card style={styles.card}>
          <Text style={styles.title}>Rating not available</Text>
          <Text style={styles.message}>
            Orders can only be rated after they are delivered or completed.
          </Text>
          <Text style={styles.subtitle}>
            Order #{order.id.slice(0, 8)} is currently '{order.status}'.
          </Text>
        </Card>
        <Button title="Back to orders" variant="outline" onPress={handleBack} />
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      testID="rate-order-screen"
    >
      <Card style={styles.card}>
        <Text style={styles.title}>Rate your order</Text>
        <Text style={styles.subtitle}>
          Order #{order.id.slice(0, 8)} \u2022 ${order.total.toFixed(2)}
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Order rating</Text>
        <StarRatingPicker
          value={orderRating}
          onChange={setOrderRating}
          testID="order-rating-picker"
        />
        <Text style={styles.hint}>
          How was your experience with {order.items.length} item
          {order.items.length !== 1 ? 's' : ''}?
        </Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Driver rating</Text>
        <StarRatingPicker
          value={driverRating}
          onChange={setDriverRating}
          testID="driver-rating-picker"
        />
        <Text style={styles.hint}>How was your delivery experience?</Text>
      </Card>

      <Card style={styles.card}>
        <Text style={styles.sectionTitle}>Comment (optional)</Text>
        <TextInput
          testID="rating-comment"
          placeholder="Add a comment\u2026"
          value={comment}
          onChangeText={setComment}
          multiline
          numberOfLines={3}
          style={styles.commentInput}
        />
      </Card>

      {submitError && (
        <View style={styles.errorRow}>
          <Text style={styles.errorText}>{submitError}</Text>
        </View>
      )}

      <Button
        title={submitting ? 'Submitting...' : 'Submit rating'}
        disabled={!canSubmit}
        onPress={onSubmit}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  contentContainer: { padding: 16 },
  card: { marginVertical: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#111' },
  message: { fontSize: 15, color: '#444', marginTop: 6, textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#8E8E93', marginTop: 4, textAlign: 'center' },
  sectionTitle: { fontSize: 15, fontWeight: '600', color: '#111', marginBottom: 8 },
  hint: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
  commentInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
  },
  errorRow: { marginTop: 8 },
  errorText: { fontSize: 13, color: '#FF3B30', textAlign: 'center' },
});
