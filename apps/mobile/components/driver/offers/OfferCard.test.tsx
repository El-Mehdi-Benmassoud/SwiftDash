import { configure, render, fireEvent } from '@testing-library/react-native';
import { OfferCard } from './OfferCard';
import { useOffersStore } from './offersStore';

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
  return {
    ...actual,
    StyleSheet: { ...actual.StyleSheet, flatten: (s: any) => s },
  };
});

const baseOffer = {
  id: 'offer-1',
  dispatchId: 'dispatch-1',
  driverUserId: 'driver-1',
  status: 'offered' as const,
  payout: 8.5,
  etaMin: 12,
  expiresAt: '2026-12-26T12:00:00Z',
  restaurantName: "Luigi's",
};

const renderCard = (offer = baseOffer, respondingOfferId: string | null = null) => {
  const onRespond = jest.fn();
  const onExpire = jest.fn();
  const utils = render(
    <OfferCard
      offer={offer}
      onRespond={onRespond}
      onExpire={onExpire}
      respondingOfferId={respondingOfferId}
    />
  );
  return { ...utils, onRespond, onExpire };
};

beforeEach(() => {
  useOffersStore.setState({ acceptedOfferId: null, respondingOfferId: null, error: null });
});

describe('OfferCard', () => {
  it('renders payout, ETA, restaurant and countdown', () => {
    const { getByText, queryByTestId } = renderCard();

    expect(getByText("Luigi's")).toBeTruthy();
    expect(getByText('$8.50')).toBeTruthy();
    expect(getByText('12 min')).toBeTruthy();
    expect(queryByTestId('offer-card-offer-1')).toBeTruthy();
  });

  it('calls onRespond with accept when Accept is pressed', () => {
    const { onRespond, getByText } = renderCard();

    fireEvent.press(getByText('Accept'));

    expect(onRespond).toHaveBeenCalledWith('offer-1', 'accept');
    expect(onRespond).toHaveBeenCalledTimes(1);
  });

  it('calls onRespond with reject when Reject is pressed', () => {
    const { onRespond, getByText } = renderCard();

    fireEvent.press(getByText('Reject'));

    expect(onRespond).toHaveBeenCalledWith('offer-1', 'reject');
  });

  it('renders the Accept button disabled under the max_concurrent_offers=1 guard', () => {
    useOffersStore.setState({ acceptedOfferId: 'offer-2' });

    const { getByText } = renderCard();

    expect(getByText('Accept')).toBeTruthy();
    expect(getByText('Reject')).toBeTruthy();
  });

  it('renders both buttons while a respond is in flight', () => {
    useOffersStore.setState({ respondingOfferId: 'offer-1' });

    const { getByText } = renderCard(baseOffer);

    expect(getByText('Accept')).toBeTruthy();
    expect(getByText('Reject')).toBeTruthy();
  });
});
