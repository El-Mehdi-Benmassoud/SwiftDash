import { configure, render } from '@testing-library/react-native';
import { OffersList } from './OffersList';
import type { DriverOffer } from './types';

configure({
  hostComponentNames: {
    text: 'span',
    textInput: 'input',
    image: 'img',
    switch: 'input',
    scrollView: 'div',
    modal: 'div',
  },
} as any);

jest.mock('react-native', () => {
  const actual = jest.requireActual('react-native');
  const el = (tag: string) => (p: any) => ({
    $$typeof: Symbol.for('react.element'),
    type: tag,
    props: p,
    key: null,
    ref: null,
  });
  return {
    ...actual,
    FlatList: (props: {
      data: any[];
      renderItem: (info: { item: any; index: number }) => object;
      [key: string]: unknown;
    }) => {
      const { data, renderItem, ...rest } = props;
      const items = (data || []).map((item: any, i: number) => renderItem({ item, index: i }));
      return el('div')({ ...rest, children: items });
    },
    StyleSheet: { ...actual.StyleSheet, flatten: (s: any) => s },
  };
});

const offers: DriverOffer[] = [
  {
    id: 'offer-1',
    dispatchId: 'dispatch-1',
    driverUserId: 'driver-1',
    status: 'offered',
    payout: 8.5,
    etaMin: 12,
    expiresAt: '2026-12-26T12:00:00Z',
    restaurantName: "Luigi's",
  },
  {
    id: 'offer-2',
    dispatchId: 'dispatch-2',
    driverUserId: 'driver-1',
    status: 'offered',
    payout: 12.0,
    etaMin: 18,
    expiresAt: '2026-12-26T12:05:00Z',
  },
];

const renderList = (props: Partial<Parameters<typeof OffersList>[0]>) =>
  render(
    <OffersList
      offers={props.offers ?? []}
      isLoading={props.isLoading ?? false}
      error={props.error ?? null}
      onRespond={jest.fn()}
      onExpire={jest.fn()}
      respondingOfferId={props.respondingOfferId ?? null}
      onRetry={jest.fn()}
    />
  );

describe('OffersList', () => {
  it('shows loading state while offers are being fetched', () => {
    const { queryByText } = renderList({ isLoading: true });

    expect(queryByText('No active offers')).toBeNull();
    expect(queryByText('Something went wrong')).toBeNull();
  });

  it('shows empty state when there are no pending offers', () => {
    const { getByText } = renderList({});

    expect(getByText('No active offers')).toBeTruthy();
  });

  it('shows error state when loading fails and there are no offers', () => {
    const { getByText } = renderList({ error: 'Network error' });

    expect(getByText('Something went wrong')).toBeTruthy();
    expect(getByText('Network error')).toBeTruthy();
  });

  it('renders one offer card per pending offer', () => {
    const { getAllByTestId, queryByText } = renderList({ offers });

    expect(getAllByTestId(/^offer-card-/)).toHaveLength(2);
    expect(queryByText('No active offers')).toBeNull();
    expect(queryByText('Something went wrong')).toBeNull();
  });
});
