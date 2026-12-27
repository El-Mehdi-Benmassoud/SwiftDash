import { Polyline, type LatLng, LineCapType, LineJoinType } from 'react-native-maps';

interface RoutePolylineProps {
  coordinates: LatLng[];
  strokeColor?: string;
  strokeWidth?: number;
  lineCap?: LineCapType;
  lineJoin?: LineJoinType;
  testID?: string;
  visible?: boolean;
}

export function RoutePolyline({
  coordinates,
  strokeColor = '#007AFF',
  strokeWidth = 4,
  lineCap = 'round',
  lineJoin = 'round',
  testID,
  visible = true,
}: RoutePolylineProps) {
  if (!visible || coordinates.length < 2) {
    return null;
  }
  return (
    <Polyline
      testID={testID}
      coordinates={coordinates}
      strokeColor={strokeColor}
      strokeWidth={strokeWidth}
      lineCap={lineCap}
      lineJoin={lineJoin}
    />
  );
}
