import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '@/lib/api';
import type { Cart, CartItem } from '@swiftdash/shared';

const CART_STORAGE_VERSION = 1;
const CART_STORAGE_KEY = 'swiftdash-cart';

export interface AddToCartData {
  menuItemId: string;
  quantity: number;
  notes?: string;
  unitPrice?: number;
}

export type CartStatus = 'idle' | 'loading' | 'syncing' | 'error';

export interface CartState {
  items: CartItem[];
  version: number;
  deliveryFee: number;
  taxRate: number;
  tip: number;
  subtotal: number;
  tax: number;
  total: number;
  itemCount: number;
  status: CartStatus;
  error: string | null;
  outOfStockItemIds: string[];
  checkoutBlocked: boolean;
  hydrated: boolean;
  setCartFromServer: (cart: Cart) => void;
  addItem: (data: AddToCartData) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  setNotes: (itemId: string, notes: string) => void;
  setTip: (tip: number) => void;
  setDeliveryFee: (fee: number) => void;
  setTaxRate: (rate: number) => void;
  handleOutOfStockEvent: (menuItemId: string, isOutOfStock: boolean) => void;
  recompute: () => void;
  hydrate: () => Promise<void>;
  setHydrated: (hydrated: boolean) => void;
  clear: () => Promise<void>;
}

type PersistedCartState = {
  version: number;
  state: {
    items: CartItem[];
    tip: number;
    deliveryFee: number;
    taxRate: number;
    outOfStockItemIds: string[];
  };
};

const initialState = {
  items: [],
  version: 0,
  deliveryFee: 0,
  taxRate: 0,
  tip: 0,
  subtotal: 0,
  tax: 0,
  total: 0,
  itemCount: 0,
  status: 'idle' as CartStatus,
  error: null as string | null,
  outOfStockItemIds: [] as string[],
  checkoutBlocked: false,
  hydrated: false,
};

export const createCartStore = () =>
  create<CartState>((set, get) => ({
    ...initialState,

    setCartFromServer: cart => {
      set({
        items: cart.items,
        version: cart.version,
        status: 'idle',
        error: null,
      });
      get().recompute();
    },

    addItem: async data => {
      const state = get();
      const prevItems = [...state.items];
      set({ status: 'syncing', error: null });

      const optimisticItem: CartItem = {
        id: `pending-${Date.now()}`,
        menuItemId: data.menuItemId,
        quantity: data.quantity,
        unitPrice: data.unitPrice ?? 0,
        notes: data.notes ?? '',
      };

      set(state => ({
        items: [...state.items, optimisticItem],
      }));
      get().recompute();

      try {
        const response = await api.cart.addItem({
          menuItemId: data.menuItemId,
          quantity: data.quantity,
          notes: data.notes,
        });
        get().setCartFromServer(response.data as Cart);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to add item to cart';
        set({ items: prevItems, status: 'error', error: message });
        get().recompute();
        throw error;
      }
    },

    updateItem: async (itemId, quantity) => {
      const state = get();
      const prevItems = [...state.items];
      set({ status: 'syncing', error: null });

      set(state => ({
        items: state.items.map(item => (item.id === itemId ? { ...item, quantity } : item)),
      }));
      get().recompute();

      try {
        const response = await api.cart.updateItem(itemId, quantity);
        get().setCartFromServer(response.data as Cart);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to update cart item';
        set({ items: prevItems, status: 'error', error: message });
        get().recompute();
        throw error;
      }
    },

    removeItem: async itemId => {
      const state = get();
      const prevItems = [...state.items];
      set({ status: 'syncing', error: null });

      set(state => ({
        items: state.items.filter(item => item.id !== itemId),
      }));
      get().recompute();

      try {
        const response = await api.cart.removeItem(itemId);
        get().setCartFromServer(response.data as Cart);
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to remove cart item';
        set({ items: prevItems, status: 'error', error: message });
        get().recompute();
        throw error;
      }
    },

    setNotes: (itemId, notes) => {
      set(state => ({
        items: state.items.map(item => (item.id === itemId ? { ...item, notes } : item)),
      }));
    },

    setTip: tip => {
      set({ tip });
      get().recompute();
    },

    setDeliveryFee: fee => {
      set({ deliveryFee: fee });
      get().recompute();
    },

    setTaxRate: rate => {
      set({ taxRate: rate });
      get().recompute();
    },

    handleOutOfStockEvent: (menuItemId, isOutOfStock) => {
      set(state => {
        const ids = new Set(state.outOfStockItemIds);
        if (isOutOfStock) {
          ids.add(menuItemId);
        } else {
          ids.delete(menuItemId);
        }
        const outOfStockItemIds = Array.from(ids);
        const checkoutBlocked = outOfStockItemIds.some(id =>
          state.items.some(item => item.menuItemId === id)
        );
        return { outOfStockItemIds, checkoutBlocked };
      });
    },

    recompute: () => {
      const state = get();
      const subtotal = state.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const tax = subtotal * state.taxRate;
      const total = subtotal + tax + state.tip + state.deliveryFee;
      const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
      set({ subtotal, tax, total, itemCount });
    },

    hydrate: async () => {
      const value = await SecureStore.getItemAsync(CART_STORAGE_KEY);
      if (value) {
        try {
          const parsed = JSON.parse(value) as PersistedCartState | null;
          if (parsed && parsed.version === CART_STORAGE_VERSION && parsed.state) {
            set({
              items: parsed.state.items,
              tip: parsed.state.tip,
              deliveryFee: parsed.state.deliveryFee,
              taxRate: parsed.state.taxRate,
              version: (parsed as PersistedCartState).version,
              outOfStockItemIds: parsed.state.outOfStockItemIds,
              hydrated: true,
            });
            get().recompute();
            return;
          }
        } catch {
          /* ignore malformed */
        }
      }
      set({ hydrated: true });
    },

    setHydrated: hydrated => {
      set({ hydrated });
    },

    clear: async () => {
      const state = get();
      const prevItems = [...state.items];
      set({ items: [], status: 'idle', error: null });
      get().recompute();
      void prevItems;
    },
  }));

export const useCartStore = createCartStore();

export const useCart = () => {
  const store = useCartStore();
  return {
    items: store.items,
    version: store.version,
    subtotal: store.subtotal,
    tax: store.tax,
    tip: store.tip,
    total: store.total,
    deliveryFee: store.deliveryFee,
    itemCount: store.itemCount,
    status: store.status,
    error: store.error,
    outOfStockItemIds: store.outOfStockItemIds,
    checkoutBlocked: store.checkoutBlocked,
    hydrated: store.hydrated,
    addItem: store.addItem,
    updateItem: store.updateItem,
    removeItem: store.removeItem,
    setNotes: store.setNotes,
    setTip: store.setTip,
    setDeliveryFee: store.setDeliveryFee,
    setTaxRate: store.setTaxRate,
    handleOutOfStockEvent: store.handleOutOfStockEvent,
    clear: store.clear,
  };
};
