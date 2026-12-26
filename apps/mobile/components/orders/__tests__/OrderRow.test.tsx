import '../testSetup';
import { render, fireEvent } from '@testing-library/react-native';
import { OrderRow } from '../OrderRow';
import { Order } from '@swiftdash/shared';

const makeOrder = (overrides: Partial<Order> = {}): Order => ({
  id: 'order-123',
  status: 'created',
  subtotal: 20,
  deliveryFee: 5,
  tax: 2,
  tip: 0,
  total: 27,
  paymentStatus: 'paid',
  items: [{ id: 'i1', menuItemId: 'm1', quantity: 1, unitPrice: 20, notes: '' }],
  createdAt: '2026-12-20T19:00:00Z',
  ...overrides,
});

describe('OrderRow', () => {
  it('renders order id, total, item count, and status badge', () => {
    const { getByText } = render(
      <OrderRow order={makeOrder()} onCancel={jest.fn()} cancellingId={null} />
    );
    expect(getByText('Order #order-12')).toBeTruthy();
    expect(getByText('$27.00')).toBeTruthy();
    expect(getByText('1 item')).toBeTruthy();
    expect(getByText('created')).toBeTruthy();
  });

  it('renders a Cancel button for cancellable statuses', () => {
    const { getByText } = render(
      <OrderRow
        order={makeOrder({ status: 'confirmed' })}
        onCancel={jest.fn()}
        cancellingId={null}
      />
    );
    expect(getByText('Cancel')).toBeTruthy();
  });

  it('does not render a Cancel button for non-cancellable statuses', () => {
    const { queryByText } = render(
      <OrderRow
        order={makeOrder({ status: 'delivered' })}
        onCancel={jest.fn()}
        cancellingId={null}
      />
    );
    expect(queryByText('Cancel')).toBeNull();
  });

  it('does not render a Cancel button for an already cancelled order', () => {
    const { queryByText } = render(
      <OrderRow
        order={makeOrder({ status: 'cancelled' })}
        onCancel={jest.fn()}
        cancellingId={null}
      />
    );
    expect(queryByText('Cancel')).toBeNull();
  });

  it('shows a refund issued badge when cancelled and paid', () => {
    const { getByText } = render(
      <OrderRow
        order={makeOrder({ status: 'cancelled', paymentStatus: 'paid' })}
        onCancel={jest.fn()}
        cancellingId={null}
      />
    );
    expect(getByText('Refund issued')).toBeTruthy();
  });

  it('calls onCancel with the order id when Cancel is pressed', () => {
    const onCancel = jest.fn();
    const { getByText } = render(
      <OrderRow order={makeOrder()} onCancel={onCancel} cancellingId={null} />
    );
    fireEvent.press(getByText('Cancel'));
    expect(onCancel).toHaveBeenCalledWith('order-123');
  });

  it('shows a spinner instead of Cancel while cancelling', () => {
    const { queryByText } = render(
      <OrderRow order={makeOrder()} onCancel={jest.fn()} cancellingId="order-123" />
    );
    expect(queryByText('Cancel')).toBeNull();
  });
});
