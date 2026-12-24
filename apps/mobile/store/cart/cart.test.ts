jest.mock('@/lib/api');

import { api } from '@/lib/api';
import { useCartStore } from './cart';
import type { Cart } from '@swiftdash/shared';

const baseCart: Cart = {
  id: 'cart-1',
  userId: 'user-1',
  restaurantId: 'rest-1',
  version: 1,
  items: [
    {
      id: 'item-1',
      menuItemId: 'menu-1',
      quantity: 2,
      unitPrice: 10,
      notes: '',
    },
  ],
  updatedAt: '2024-01-01T00:00:00Z',
};

beforeEach(() => {
  jest.clearAllMocks();
  useCartStore.setState({
    items: [],
    version: 0,
    deliveryFee: 0,
    taxRate: 0,
    tip: 0,
    subtotal: 0,
    tax: 0,
    total: 0,
    itemCount: 0,
    status: 'idle',
    error: null,
    outOfStockItemIds: [],
    checkoutBlocked: false,
    hydrated: false,
  });
});

describe('useCartStore optimistic updates', () => {
  it('optimistically adds an item and reconciles with the server on success', async () => {
    (api.cart.addItem as jest.Mock).mockResolvedValue({ data: baseCart });

    const promise = useCartStore.getState().addItem({
      menuItemId: 'menu-1',
      quantity: 2,
      unitPrice: 10,
      notes: 'extra cheese',
    });

    expect(useCartStore.getState().items).toHaveLength(1);
    expect(useCartStore.getState().items[0]!.notes).toBe('extra cheese');
    expect(useCartStore.getState().subtotal).toBe(20);
    expect(useCartStore.getState().status).toBe('syncing');

    await promise;

    const state = useCartStore.getState();
    expect(api.cart.addItem).toHaveBeenCalledWith({
      menuItemId: 'menu-1',
      quantity: 2,
      notes: 'extra cheese',
    });
    expect(state.status).toBe('idle');
    expect(state.error).toBeNull();
    expect(state.items).toEqual(baseCart.items);
    expect(state.version).toBe(1);
  });

  it('rolls back the cart when adding an item fails', async () => {
    (api.cart.addItem as jest.Mock).mockRejectedValue(new Error('out of stock'));

    await expect(
      useCartStore.getState().addItem({ menuItemId: 'menu-1', quantity: 2 })
    ).rejects.toThrow('out of stock');

    const state = useCartStore.getState();
    expect(state.items).toHaveLength(0);
    expect(state.subtotal).toBe(0);
    expect(state.status).toBe('error');
    expect(state.error).toBe('out of stock');
  });

  it('optimistically updates quantity and rolls back on error', async () => {
    useCartStore.getState().setCartFromServer(baseCart);
    jest.mocked(api.cart.updateItem).mockRejectedValue(new Error('conflict'));

    const promise = useCartStore.getState().updateItem('item-1', 5);

    expect(useCartStore.getState().items[0]!.quantity).toBe(5);
    expect(useCartStore.getState().subtotal).toBe(50);

    await expect(promise).rejects.toThrow('conflict');

    const state = useCartStore.getState();
    expect(state.items[0]!.quantity).toBe(2);
    expect(state.subtotal).toBe(20);
    expect(state.status).toBe('error');
  });

  it('optimistically removes an item and rolls back on error', async () => {
    useCartStore.getState().setCartFromServer(baseCart);
    jest.mocked(api.cart.removeItem).mockRejectedValue(new Error('not found'));

    const promise = useCartStore.getState().removeItem('item-1');

    expect(useCartStore.getState().items).toHaveLength(0);

    await expect(promise).rejects.toThrow('not found');

    const state = useCartStore.getState();
    expect(state.items).toEqual(baseCart.items);
    expect(state.status).toBe('error');
  });
});

describe('price roll-up', () => {
  it('computes subtotal, tax, tip and total', () => {
    useCartStore.getState().setCartFromServer({
      ...baseCart,
      items: [
        { ...baseCart.items[0]!, quantity: 2, unitPrice: 10 },
        { id: 'item-2', menuItemId: 'menu-2', quantity: 1, unitPrice: 5, notes: '' },
      ],
    });
    useCartStore.getState().setTip(3);
    useCartStore.getState().setDeliveryFee(5);
    useCartStore.getState().setTaxRate(0.1);

    const state = useCartStore.getState();
    expect(state.subtotal).toBe(25);
    expect(state.tax).toBe(2.5);
    expect(state.tip).toBe(3);
    expect(state.total).toBe(35.5);
    expect(state.itemCount).toBe(3);
  });
});

describe('notes', () => {
  it('updates item notes optimistically', () => {
    useCartStore.getState().setCartFromServer(baseCart);
    useCartStore.getState().setNotes('item-1', 'no onions');
    expect(useCartStore.getState().items[0]!.notes).toBe('no onions');
  });
});

describe('out-of-stock events', () => {
  it('flags the cart line item and blocks checkout', () => {
    useCartStore.getState().setCartFromServer(baseCart);

    useCartStore.getState().handleOutOfStockEvent('menu-1', true);

    let state = useCartStore.getState();
    expect(state.outOfStockItemIds).toContain('menu-1');
    expect(state.checkoutBlocked).toBe(true);

    useCartStore.getState().handleOutOfStockEvent('menu-1', false);

    state = useCartStore.getState();
    expect(state.outOfStockItemIds).not.toContain('menu-1');
    expect(state.checkoutBlocked).toBe(false);
  });
});
