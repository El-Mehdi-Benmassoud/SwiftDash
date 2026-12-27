import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';

interface DispatchMapProps {
  merchant: { name: string; coordinate: { latitude: number; longitude: number } };
  customer: { coordinate: { latitude: number; longitude: number } };
  driver: { coordinate: { latitude: number; longitude: number } } | null;
  showRoute: boolean;
}

export function DispatchMap({ merchant, customer, driver, showRoute }: DispatchMapProps) {
  const routeCoordinates =
    showRoute && driver
      ? [merchant.coordinate, driver.coordinate, customer.coordinate].filter(
          (c): c is { latitude: number; longitude: number } => c != null
        )
      : [];

  return (
    <View style={styles.mapContainer}>
      <MapView style={styles.map} showsUserLocation={false}>
        <Marker
          coordinate={merchant.coordinate}
          title={merchant.name}
          description="Pickup"
          pinColor="#34C759"
        />
        <Marker
          coordinate={customer.coordinate}
          title="Customer"
          description="Dropoff"
          pinColor="#007AFF"
        />
        {driver && (
          <Marker
            coordinate={driver.coordinate}
            title="Driver"
            description="Your location"
            pinColor="#FF3B30"
          />
        )}
        {showRoute && routeCoordinates.length > 0 && (
          <Polyline coordinates={routeCoordinates} strokeColor="#007AFF" strokeWidth={3} />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  mapContainer: { flex: 1, marginTop: 0 },
  map: { ...StyleSheet.absoluteFillObject },
});
