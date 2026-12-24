// react-native ships TypeScript `as` casts in its .js sources, which this
// project's babel preset does not strip for plain .js files. Mock react-native
// so the real source is never transformed/loaded in tests.
jest.mock('react-native', () => {
  const React = require('react');

  const forward = (name) =>
    React.forwardRef((props, ref) => {
      const { children, ...rest } = props;
      return React.createElement(
        'div',
        { ...rest, ref, 'data-component': name },
        children
      );
    });

  const View = forward('View');
  const Text = forward('Text');
  const TouchableOpacity = forward('TouchableOpacity');

  View.displayName = 'View';
  Text.displayName = 'Text';
  TouchableOpacity.displayName = 'TouchableOpacity';

  const StyleSheet = {
    create: (obj) => obj,
    flatten: (obj) => obj,
    hairlineWidth: 1,
    absoluteFillObject: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  };

  return {
    View,
    Text,
    TouchableOpacity,
    Pressable: TouchableOpacity,
    StyleSheet,
  };
});

import { render, fireEvent } from '@testing-library/react-native';
import { Restaurant } from '@swiftdash/shared';
import { RestaurantCard } from '../RestaurantCard';

const restaurant: Restaurant = {
  id: '1',
  name: 'Bella Pasta',
  cuisine: 'Italian',
  deliveryFee: 3.99,
  minOrder: 15,
  avgPrepMin: 25,
  isOnline: true,
  isActive: true,
};

describe('RestaurantCard', () => {
  it('renders name, cuisine, delivery fee, ETA and online badge', () => {
    const { getByText } = render(<RestaurantCard restaurant={restaurant} />);

    expect(getByText('Bella Pasta')).toBeTruthy();
    expect(getByText('Italian')).toBeTruthy();
    expect(getByText('$3.99 delivery')).toBeTruthy();
    expect(getByText('25 min')).toBeTruthy();
    expect(getByText('Online')).toBeTruthy();
  });

  it('renders offline badge when restaurant is not online', () => {
    const { getByText } = render(
      <RestaurantCard restaurant={{ ...restaurant, isOnline: false }} />
    );

    expect(getByText('Offline')).toBeTruthy();
  });

  it('calls onPress with the restaurant id when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(<RestaurantCard restaurant={restaurant} onPress={onPress} />);

    fireEvent.press(getByText('Bella Pasta'));
    expect(onPress).toHaveBeenCalledWith('1');
  });
});
