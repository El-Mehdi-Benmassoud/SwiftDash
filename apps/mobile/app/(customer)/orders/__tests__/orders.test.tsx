import { render } from '@testing-library/react-native';
import OrdersHistoryScreen from '../index';

describe('OrderHistoryScreen', () => {
  it('renders order history screen', () => {
    const { getByText } = render(<OrdersHistoryScreen />);
    expect(getByText('Order History')).toBeTruthy();
  });
});