import { useLocalSearchParams } from 'expo-router';
import { TrackingScreen } from './TrackingScreen';

export default function TrackingScreenRoute() {
  const { orderId } = useLocalSearchParams<{ orderId?: string }>();
  if (!orderId) {
    return null;
  }
  return <TrackingScreen orderId={orderId} />;
}
