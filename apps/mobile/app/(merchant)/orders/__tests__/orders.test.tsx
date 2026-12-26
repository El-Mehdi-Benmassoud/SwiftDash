import { render } from '@testing-library/react-native';
import MerchantOrdersScreen from '../index';

describe('MerchantOrdersScreen', () => {
  it('renders merchant order screen', () => {
    const { getByText } = render(<MerchantOrdersScreen />);
    expect(getByText('Order Inbox')).toBeTruthy();
  });
});