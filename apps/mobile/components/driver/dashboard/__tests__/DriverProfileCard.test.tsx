import { StyleSheet } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render, fireEvent } from '@testing-library/react-native';
import { DriverProfileCard } from '../DriverProfileCard';

if (!(StyleSheet as unknown as { flatten?: unknown }).flatten) {
  (StyleSheet as unknown as { flatten: (style: unknown) => unknown }).flatten = (style: unknown) =>
    style;
}

configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  },
} as unknown as Record<string, string>);

const baseDriver = {
  id: 'driver-1',
  email: 'jane.doe@example.com',
  firstName: 'Jane',
  lastName: 'Doe',
  phone: '555-0100',
  role: 'DRIVER' as const,
  isActive: true,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

describe('DriverProfileCard', () => {
  it('renders driver name and Online badge', () => {
    const { getByText } = render(
      <DriverProfileCard driver={baseDriver} isOnline isToggling={false} onToggle={jest.fn()} />
    );
    expect(getByText('Jane')).toBeTruthy();
    expect(getByText('jane.doe@example.com')).toBeTruthy();
    expect(getByText('Online')).toBeTruthy();
  });

  it('renders Offline badge when the driver is offline', () => {
    const { getByText } = render(
      <DriverProfileCard
        driver={{ ...baseDriver }}
        isOnline={false}
        isToggling={false}
        onToggle={jest.fn()}
      />
    );
    expect(getByText('Offline')).toBeTruthy();
  });

  it('calls onToggle when the toggle button is pressed', () => {
    const onToggle = jest.fn();
    const { getByText } = render(
      <DriverProfileCard driver={baseDriver} isOnline isToggling={false} onToggle={onToggle} />
    );
    fireEvent.press(getByText('Go Offline'));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('applies the disabled prop to the toggle button while a toggle is in flight', () => {
    const { getByText } = render(
      <DriverProfileCard driver={baseDriver} isOnline isToggling onToggle={jest.fn()} />
    );
    // RNTL wraps the text in a Text composite before the host TouchableOpacity div,
    // so walk up two levels to reach the disabled host element.
    const touchable = getByText('Go Offline').parent.parent;
    expect(touchable.props.disabled).toBe(true);
  });
});
