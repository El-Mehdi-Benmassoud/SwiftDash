import { render } from '@testing-library/react-native';
import MerchantDashboardScreen from '../index';

describe('MerchantDashboardScreen', () => {
  it('renders merchant dashboard screen', () => {
    const { getByText } = render(<MerchantDashboardScreen />);
    expect(getByText('Merchant Dashboard')).toBeTruthy();
  });
});