import { Marker, type LatLng } from 'react-native-maps';
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const AnimatedMarker = Animated.createAnimatedComponent(Marker);

interface AnimatedDriverMarkerProps {
  coordinate: LatLng;
  testID?: string;
}

/**
 * Driver marker that animates its coordinate smoothly as the driver's location
 * updates over the WebSocket.
 */
export function AnimatedDriverMarker({ coordinate, testID }: AnimatedDriverMarkerProps) {
  const animatedCoord = useSharedValue<LatLng>(coordinate);

  useAnimatedReaction(
    () => coordinate,
    next => {
      animatedCoord.value = withTiming(next, { duration: 600 });
    },
    []
  );

  const animatedProps = useAnimatedProps(() => ({
    coordinate: animatedCoord.value,
  }));

  return (
    <AnimatedMarker
      coordinate={coordinate}
      animatedProps={animatedProps as unknown as Record<string, unknown>}
      title="Driver"
      testID={testID}
    />
  );
}
