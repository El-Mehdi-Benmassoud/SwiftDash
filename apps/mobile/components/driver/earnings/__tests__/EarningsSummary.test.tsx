import { StyleSheet } from 'react-native';
import { configure } from '@testing-library/react-native';
import { render } from '@testing-library/react-native';
import { EarningsSummary } from '../EarningsSummary';

// RNTL accessibility queries call StyleSheet.flatten on every styled element.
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

const earnings = {
  driverUserId: 'driver-1',
  totalPaid: 342.5,
  daily: [
    { date: '2026-12-21', trips: 4, earned: 34.0 },
    { date: '2026-12-20', trips: 3, earned: 25.5 },
  ],
  weekly: [{ week: '2026-W51', trips: 22, earned: 187.0 }],
};

describe('EarningsSummary', () => {
  it('renders total paid and daily/weekly breakdown', () => {
    const { getByText } = render(<EarningsSummary earnings={earnings} />);
    expect(getByText('$342.50')).toBeTruthy();
    expect(getByText('2026-12-21')).toBeTruthy();
    expect(getByText('2026-12-20')).toBeTruthy();
    expect(getByText('2026-W51')).toBeTruthy();
    expect(getByText('+$34.00')).toBeTruthy();
    expect(getByText('+$187.00')).toBeTruthy();
  });

  it('renders a single-trip label without pluralizing', () => {
    const { getAllByText } = render(
      <EarningsSummary
        earnings={{
          ...earnings,
          daily: [{ date: '2026-12-21', trips: 1, earned: 10.0 }],
          weekly: [{ week: '2026-W51', trips: 1, earned: 10.0 }],
        }}
      />
    );
    expect(getAllByText('1 trip · $10.00')).toHaveLength(2);
  });
});
