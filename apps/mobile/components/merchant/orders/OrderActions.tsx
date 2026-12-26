import { View, Text, StyleSheet } from 'react-native';
import { Button } from '@/components/ui';
import { useMerchantOrderActions } from './useMerchantOrderActions';

interface OrderActionsProps {
  orderId: string;
  status: string;
}

export function OrderActions({ orderId, status }: OrderActionsProps) {
  const { transition, cancel, isTransitioning, isCancelling, transitionError } =
    useMerchantOrderActions({ orderId });

  const isCreated = status === 'created';
  const isConfirmed = status === 'confirmed';
  const isPreparing = status === 'preparing';
  const canCancel = isCreated || isConfirmed || isPreparing;
  const isMutating = isTransitioning || isCancelling;

  return (
    <View style={styles.container}>
      {isCreated && (
        <Button
          title="Accept Order"
          onPress={() => transition('confirmed')}
          disabled={isMutating}
          variant="secondary"
        />
      )}
      {isConfirmed && (
        <Button
          title="Start Preparing"
          onPress={() => transition('preparing')}
          disabled={isMutating}
          variant="secondary"
        />
      )}
      {isPreparing && (
        <Button
          title="Mark Ready for Pickup"
          onPress={() => transition('ready_for_pickup')}
          disabled={isMutating}
          variant="secondary"
        />
      )}
      {canCancel && (
        <Button
          title="Cancel Order"
          onPress={() => cancel()}
          disabled={isMutating}
          variant="outline"
          style={styles.cancelButton}
        />
      )}
      {transitionError && <Text style={styles.errorText}>{transitionError}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10, marginTop: 12 },
  cancelButton: { alignSelf: 'center' },
  errorText: {
    color: '#FF3B30',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
  },
});
