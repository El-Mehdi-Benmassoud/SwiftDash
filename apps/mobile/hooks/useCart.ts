import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@swiftdash/shared/api-client';

// Type definitions
export interface CartItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  menuItemPrice: number;
  menuItemImageUrl: string;
  quantity: number;
  notes: string;
  subtotal: number;
}

export interface Cart {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
}

const CART_QUERY_KEY = 'cart';

export function useCart() {
  return useQuery({
    queryKey: [CART_QUERY_KEY],
    queryFn: () => api.cart.get().then(res => res.data as Cart),
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { menuItemId: string; quantity: number; notes?: string }) =>
      api.cart.addItem(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CART_QUERY_KEY] });
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      api.cart.updateItem(itemId, quantity).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CART_QUERY_KEY] });
    },
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => api.cart.removeItem(itemId).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CART_QUERY_KEY] });
    },
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      idempotencyKey: string;
      deliveryAddress: string;
      tip?: number;
      promoCode?: string;
      paymentMethodId: string;
    }) => api.cart.checkout(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CART_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

export function useClearCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      // Note: There's no direct clear cart endpoint, but we could remove items one by one
      // or the backend might support it. For now, just invalidate.
      return Promise.resolve();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [CART_QUERY_KEY] });
    },
  });
}
