import { render } from '@testing-library/react-native';
import RestaurantDetailScreen from '../index';

describe('RestaurantDetailScreen', () => {
  it('renders restaurant detail screen', () => {
    const { getByText } = render(<RestaurantDetailScreen />);
    expect(getByText('Loading restaurant...')).toBeTruthy();
  });
});