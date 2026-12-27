import { render } from '@testing-library/react-native';
import { configure } from '@testing-library/react-native';

import { StyleSheet } from 'react-native';

// RNTL accessibility queries call StyleSheet.flatten on every styled element.
if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (style: unknown) => unknown }).flatten = (style: unknown) =>
    style;
}

configure({
  hostComponentNames: {
    mapview: 'div',
    marker: 'div',
    polyline: 'div',
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  } as unknown as Record<string, string>,
} as any);

jest.mock('react-native-maps', () => {
  const MapView = ({ children, ...props }: any) => <div {...props}>{children}</div>;
  const Marker = ({ children, ...props }: any) => <div {...props}>{children}</div>;
  const Polyline = ({ testID, ...props }: any) => <div {...props} testID={testID} />;
  return {
    __esModule: true,
    default: MapView,
    MapView,
    Marker,
    Polyline,
  };
});

jest.mock('react-native-reanimated', () => {
  const Animated = { createAnimatedComponent: (component: any) => component };
  return {
    __esModule: true,
    default: Animated,
    ...Animated,
    useSharedValue: (initial: any) => ({ value: initial }),
    useAnimatedReaction: (prepare: any, effect: any) => {
      effect(prepare(), null);
    },
    withTiming: (value: any) => value,
    useAnimatedStyle: (fn: any) => fn(),
    useAnimatedProps: (updater: any) => updater(),
    useDerivedValue: (fn: any) => ({ value: fn() }),
    runOnJS: (fn: any) => fn,
  };
});

import { TrackingMap } from '../TrackingMap';

const restaurant = { name: 'Luigi', coordinate: { latitude: 37.7749, longitude: -122.4194 } };
const customer = { coordinate: { latitude: 37.7849, longitude: -122.4294 } };

describe('TrackingMap', () => {
  it('renders the restaurant, customer, and driver markers plus the route polyline', () => {
    const { getByTestId } = render(
      <TrackingMap
        restaurant={restaurant}
        customerDropoff={customer}
        driverLocation={{ latitude: 37.77, longitude: -122.43 }}
        showRoute={true}
      />
    );
    expect(getByTestId('tracking-map-marker-restaurant')).toBeTruthy();
    expect(getByTestId('tracking-map-marker-customer')).toBeTruthy();
    expect(getByTestId('tracking-map-marker-driver')).toBeTruthy();
    expect(getByTestId('tracking-map-polyline')).toBeTruthy();
    expect(getByTestId('tracking-map-marker-restaurant').props.coordinate).toEqual(
      restaurant.coordinate
    );
    expect(getByTestId('tracking-map-marker-customer').props.coordinate).toEqual(
      customer.coordinate
    );
    expect(getByTestId('tracking-map-marker-driver').props.animatedProps.coordinate).toEqual({
      latitude: 37.77,
      longitude: -122.43,
    });
  });

  it('omits the route polyline when not out for delivery', () => {
    const { queryByTestId } = render(
      <TrackingMap
        restaurant={restaurant}
        customerDropoff={customer}
        driverLocation={null}
        showRoute={false}
      />
    );
    expect(queryByTestId('tracking-map-polyline')).toBeNull();
  });

  it('animates the driver marker to new coordinates', () => {
    const { getByTestId, rerender } = render(
      <TrackingMap
        restaurant={restaurant}
        customerDropoff={customer}
        driverLocation={{ latitude: 37.77, longitude: -122.43 }}
        showRoute={false}
      />
    );
    expect(getByTestId('tracking-map-marker-driver').props.animatedProps.coordinate).toEqual({
      latitude: 37.77,
      longitude: -122.43,
    });

    rerender(
      <TrackingMap
        restaurant={restaurant}
        customerDropoff={customer}
        driverLocation={{ latitude: 37.78, longitude: -122.44 }}
        showRoute={false}
      />
    );
    expect(getByTestId('tracking-map-marker-driver').props.animatedProps.coordinate).toEqual({
      latitude: 37.78,
      longitude: -122.44,
    });
  });
});
