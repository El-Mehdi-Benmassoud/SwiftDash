import { useEffect, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useOrder } from '@/lib/api/hooks';
import { useAuthStore } from '@/store/auth';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { PinEntry } from '@/components/driver/pod/PinEntry';
import { PhotoUpload, capturePhoto } from '@/components/driver/pod/PhotoUpload';
import { PodSuccess } from '@/components/driver/pod/PodSuccess';
import { usePodSubmit } from '@/components/driver/pod/usePodSubmit';
import { useOrderStatusWS } from '@/components/driver/pod/useOrderStatusWS';

/**
 * Customer-unreachable timeout: if proof of delivery is not submitted within
 * this window, the driver is returned to the merchant flow.
 */
const POD_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export default function DriverPodScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const orderId = typeof params.orderId === 'string' ? params.orderId : '';
  const accessToken = useAuthStore(state => state.accessToken);

  const { data: order } = useOrder(orderId);
  const earningsCredit = order?.total ?? 0;

  const { submitPin, submitPhoto, isSubmitting, submitError } = usePodSubmit({
    orderId,
    onSuccess: result => {
      setSuccess({
        proofOfDelivery: result.proofOfDelivery,
        earningsCredit,
      });
    },
  });

  useOrderStatusWS({
    accessToken,
    orderId,
    onDelivered: () => setDelivered(true),
    onCompleted: credit => {
      setCompleted(true);
      setSuccess({
        proofOfDelivery: 'photo_verified',
        earningsCredit: (credit as number | undefined) ?? earningsCredit,
      });
    },
  });

  const [mode, setMode] = useState<'pin' | 'photo'>('pin');
  const [pin, setPin] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    proofOfDelivery: 'pin_verified' | 'photo_verified';
    earningsCredit: number;
  } | null>(null);
  const [delivered, setDelivered] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Start the customer-unreachable timeout when the screen opens.
  useEffect(() => {
    if (!orderId || success || timedOut) return;
    timeoutRef.current = setTimeout(() => {
      setTimedOut(true);
    }, POD_TIMEOUT_MS);
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [orderId, success, timedOut]);

  const handleReturnToMerchant = useCallback(() => {
    router.replace('/(merchant)');
  }, [router]);

  const handleSwitchMode = useCallback(
    (next: 'pin' | 'photo') => {
      setMode(next);
      setError(null);
    },
    [setMode, setError]
  );

  const handlePinChange = useCallback(
    (text: string) => {
      setPin(text);
      setError(null);
    },
    [setPin, setError]
  );

  const handleSubmitPin = useCallback(async () => {
    setError(null);
    if (pin.length !== 4) {
      setError('Please enter all 4 digits of the customer PIN.');
      return;
    }
    try {
      await submitPin(pin);
    } catch (err) {
      setError(
        (err as { message?: string }).message ?? (err as Error).message ?? 'PIN submission failed.'
      );
    }
  }, [pin, submitPin, setError]);

  const handleSubmitPhoto = useCallback(async () => {
    setError(null);
    try {
      const url = await capturePhoto();
      setPhotoUrl(url);
      await submitPhoto(url);
    } catch (err) {
      setError(
        (err as { message?: string }).message ?? (err as Error).message ?? 'Photo upload failed.'
      );
    }
  }, [submitPhoto, setPhotoUrl, setError]);

  const isReady = (mode === 'pin' && pin.length === 4) || (mode === 'photo' && photoUrl !== null);

  if (!orderId) {
    return <LoadingState />;
  }

  if (success) {
    return (
      <PodSuccess
        orderId={orderId}
        proofOfDelivery={success.proofOfDelivery}
        earningsCredit={success.earningsCredit}
        onDone={() => router.replace('/(driver)/earnings')}
      />
    );
  }

  if (timedOut) {
    return (
      <View style={styles.timeoutContainer}>
        <Text style={styles.timeoutTitle}>Customer unreachable</Text>
        <Text style={styles.timeoutMessage}>
          Proof of delivery was not submitted within the time window. Returning you to the merchant
          flow.
        </Text>
        <Button
          title="Return to merchant flow"
          onPress={handleReturnToMerchant}
          variant="outline"
        />
      </View>
    );
  }

  const submitLabel = mode === 'pin' ? 'Submit PIN' : 'Submit Photo';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Proof of Delivery</Text>
      <Text style={styles.subtitle}>Order {orderId}</Text>
      {delivered && <Text style={styles.statusText}>Order marked delivered</Text>}
      {completed && <Text style={styles.statusText}>Trip completed — earnings credited</Text>}

      <View style={styles.modeBar}>
        <Button
          title="PIN"
          onPress={() => handleSwitchMode('pin')}
          variant={mode === 'pin' ? 'secondary' : 'outline'}
          disabled={isSubmitting}
        />
        <Button
          title="Photo"
          onPress={() => handleSwitchMode('photo')}
          variant={mode === 'photo' ? 'secondary' : 'outline'}
          disabled={isSubmitting}
        />
      </View>

      {mode === 'pin' ? (
        <PinEntry
          value={pin}
          onChangeText={handlePinChange}
          disabled={isSubmitting}
          error={error ?? undefined}
        />
      ) : (
        <PhotoUpload
          onCapture={handleSubmitPhoto}
          isUploading={isSubmitting}
          photoUrl={photoUrl}
          error={error}
        />
      )}

      {submitError && <Text style={styles.errorText}>{submitError}</Text>}
      {error && <Text style={styles.errorText}>{error}</Text>}

      <Button
        title={submitLabel}
        onPress={mode === 'pin' ? handleSubmitPin : handleSubmitPhoto}
        disabled={isSubmitting || !isReady}
        variant="primary"
      />

      {timedOut && (
        <Button
          title="Return to merchant flow"
          onPress={handleReturnToMerchant}
          variant="outline"
          style={styles.returnButton}
        />
      )}

      {error && (
        <ErrorState
          message={error}
          onRetry={handleReturnToMerchant}
          retryText="Return to merchant flow"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#111', marginBottom: 4, textAlign: 'center' },
  subtitle: { fontSize: 15, color: '#8E8E93', marginBottom: 20, textAlign: 'center' },
  statusText: { fontSize: 13, color: '#34C759', marginBottom: 12, textAlign: 'center' },
  modeBar: { flexDirection: 'row', gap: 10, marginBottom: 16, justifyContent: 'center' },
  errorText: { fontSize: 13, color: '#FF3B30', textAlign: 'center', marginBottom: 12 },
  returnButton: { marginTop: 12, alignSelf: 'center' },
  timeoutContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  timeoutTitle: { fontSize: 20, fontWeight: '700', color: '#111', marginBottom: 8 },
  timeoutMessage: { fontSize: 15, color: '#8E8E93', textAlign: 'center', marginBottom: 16 },
});
