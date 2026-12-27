import MapView, { Marker, type LatLng } from 'react-native-maps';
import { StyleSheet } from 'react-native';
import { AnimatedDriverMarker } from './AnimatedDriverMarker';
import { RoutePolyline } from './RoutePolyline';

const DEFAULT_REGION = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

interface TrackingMapProps {
  restaurant: { name: string; coordinate: LatLng };
  customerDropoff: { coordinate: LatLng };
  driverLocation: { latitude: number; longitude: number } | null;
  showRoute: boolean;
}

/**
 * Live-tracking map: restaurant marker, customer dropoff marker, animated
 * driver marker, and a route polyline (shown once the order is out for
 * delivery).
 */
export function TrackingMap({
  restaurant,
  customerDropoff,
  driverLocation,
  showRoute,
}: TrackingMapProps) {
  const middleLat = (restaurant.coordinate.latitude + customerDropoff.coordinate.latitude) / 2;
  const middleLng = (restaurant.coordinate.longitude + customerDropoff.coordinate.longitude) / 2;
  const initialRegion = {
    ...DEFAULT_REGION,
    latitude: middleLat,
    longitude: middleLng,
  };

  return (
    <MapView style={styles.map} initialRegion={initialRegion}>
      <Marker
        testID="tracking-map-marker-restaurant"
        coordinate={restaurant.coordinate}
        title={restaurant.name}
        pinColor="#34C759"
      />
      <Marker
        testID="tracking-map-marker-customer"
        coordinate={customerDropoff.coordinate}
        title="Customer dropoff"
        pinColor="#FF3B30"
      />
      {driverLocation && (
        <AnimatedDriverMarker testID="tracking-map-marker-driver" coordinate={driverLocation} />
      )}
      {showRoute && (
        <RoutePolyline
          testID="tracking-map-polyline"
          coordinates={[restaurant.coordinate, customerDropoff.coordinate]}
        />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { ...StyleSheet.absoluteFillObject, height: 420, width: '100%' },
});
