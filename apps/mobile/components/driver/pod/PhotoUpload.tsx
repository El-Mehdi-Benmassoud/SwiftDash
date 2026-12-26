/**
 * Photo capture for proof of delivery.
 *
 * In the real app this launches the device camera / image picker and returns a
 * local file URI that is then uploaded to S3/CloudFront. For the MVP the photo
 * URL is submitted directly to POST /orders/{id}/pod; the backend validates the
 * referenced photo and returns `photo_verified`.
 *
 * Exported as its own module so tests can mock the capture/implement upload.
 */
export async function capturePhoto(): Promise<string> {
  // Placeholder: real implementation uses expo-image-picker and returns the
  // selected/captured image URI, then uploads it to object storage.
  return `file:///swiftdash/pod/${Date.now()}.jpg`;
}

export interface PhotoUploadProps {
  onCapture: () => void;
  isUploading: boolean;
  photoUrl: string | null;
  error: string | null;
}

import { Button } from '@/components/ui/Button';
import { View, Text, StyleSheet } from 'react-native';

export function PhotoUpload({ onCapture, isUploading, photoUrl, error }: PhotoUploadProps) {
  return (
    <View style={styles.container}>
      <Button
        title="Capture / Upload Photo"
        onPress={onCapture}
        disabled={isUploading}
        variant="secondary"
      />
      {photoUrl && (
        <View style={styles.previewContainer}>
          <Text style={styles.previewLabel}>Photo captured</Text>
          <Text style={styles.previewUrl}>{photoUrl}</Text>
        </View>
      )}
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  previewContainer: { marginTop: 10, padding: 10, backgroundColor: '#F2F2F7', borderRadius: 8 },
  previewLabel: { fontSize: 13, fontWeight: '600', color: '#111', marginBottom: 4 },
  previewUrl: { fontSize: 12, color: '#8E8E93', fontFamily: 'monospace' },
  errorText: { fontSize: 13, color: '#FF3B30', marginTop: 8 },
});
