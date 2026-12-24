import { render, fireEvent } from '@testing-library/react-native';
import React from 'react';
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
    const { getByText } = render(<RestaurantCard restaurant={{ ...restaurant, isOnline: false }} />);

    expect(getByText('Offline')).toBeTruthy();
  });

  it('calls onPress with the restaurant id when pressed', () => {
    const onPress = jest.fn();
    const { getByText } = render(<RestaurantCard restaurant={restaurant} onPress={onPress} />);

    fireEvent.press(getByText('Bella Pasta'));
    expect(onPress).toHaveBeenCalledWith('1');
  });
});
