import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@swiftdash/shared/api-client';

// Type definitions based on API responses
export interface Restaurant {
  id: string;
  name: string;
  description: string;
  cuisine: string;
  address: string;
  phone: string;
  imageUrl: string;
  isOnline: boolean;
  rating: number;
  deliveryFee: number;
  minOrder: number;
  deliveryTimeMinutes: number;
  createdAt: string;
  updatedAt: string;
}

export interface RestaurantListResponse {
  content: Restaurant[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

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

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  driverId: string | null;
  status: string;
  items: Array<{
    menuItemId: string;
    menuItemName: string;
    quantity: number;
    price: number;
    notes: string;
  }>;
  deliveryAddress: string;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  tip: number;
  total: number;
  paymentStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListResponse {
  content: Order[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface DispatchOffer {
  id: string;
  orderId: string;
  driverId: string;
  status: string;
  expiresAt: string;
  createdAt: string;
}

export interface TrackingInfo {
  orderId: string;
  driverId: string | null;
  driverLatitude: number | null;
  driverLongitude: number | null;
  status: string;
  estimatedDeliveryTime: string | null;
  updatedAt: string;
}

// Query keys
export const queryKeys = {
  restaurants: {
    all: ['restaurants'] as const,
    list: (params?: { page?: number; size?: number; cuisine?: string; isOnline?: boolean }) =>
      [...queryKeys.restaurants.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.restaurants.all, 'detail', id] as const,
  },
  menu: {
    categories: (restaurantId: string, params?: { page?: number; size?: number }) =>
      ['menu', 'categories', restaurantId, params] as const,
    items: (params?: {
      restaurantId?: string;
      categoryId?: string;
      availableOnly?: boolean;
      page?: number;
      size?: number;
    }) => ['menu', 'items', params] as const,
  },
  cart: {
    all: ['cart'] as const,
    detail: () => [...queryKeys.cart.all] as const,
  },
  orders: {
    all: ['orders'] as const,
    list: (params?: { status?: string; page?: number; size?: number }) =>
      [...queryKeys.orders.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.orders.all, 'detail', id] as const,
    tracking: (orderId: string) => [...queryKeys.orders.all, 'tracking', orderId] as const,
  },
  dispatch: {
    offers: (params?: {
      orderId?: string;
      driverId?: string;
      status?: string;
      page?: number;
      size?: number;
    }) => ['dispatch', 'offers', params] as const,
    tracking: (orderId: string) => ['dispatch', 'tracking', orderId] as const,
  },
};

// Restaurant hooks
export function useRestaurants(params?: {
  page?: number;
  size?: number;
  cuisine?: string;
  isOnline?: boolean;
}) {
  return useQuery({
    queryKey: queryKeys.restaurants.list(params),
    queryFn: () => api.restaurants.list(params).then(res => res.data as RestaurantListResponse),
  });
}

export function useRestaurant(id: string) {
  return useQuery({
    queryKey: queryKeys.restaurants.detail(id),
    queryFn: () => api.restaurants.get(id).then(res => res.data as Restaurant),
    enabled: !!id,
  });
}

// Menu hooks
export function useMenuCategories(restaurantId: string, params?: { page?: number; size?: number }) {
  return useQuery({
    queryKey: queryKeys.menu.categories(restaurantId, params),
    queryFn: () =>
      api.menu.listCategories(restaurantId, params).then(res => res.data as MenuCategory[]),
    enabled: !!restaurantId,
  });
}

export function useMenuItems(params?: {
  restaurantId?: string;
  categoryId?: string;
  availableOnly?: boolean;
  page?: number;
  size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.menu.items(params),
    queryFn: () => api.menu.listItems(params).then(res => res.data as MenuItem[]),
  });
}

// Cart hooks
export function useCart() {
  return useQuery({
    queryKey: queryKeys.cart.detail(),
    queryFn: () => api.cart.get().then(res => res.data as Cart),
  });
}

export function useAddToCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { menuItemId: string; quantity: number; notes?: string }) =>
      api.cart.addItem(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ itemId, quantity }: { itemId: string; quantity: number }) =>
      api.cart.updateItem(itemId, quantity).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
    },
  });
}

export function useRemoveFromCart() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (itemId: string) => api.cart.removeItem(itemId).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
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
      queryClient.invalidateQueries({ queryKey: queryKeys.cart.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

// Order hooks
export function useOrders(params?: { status?: string; page?: number; size?: number }) {
  return useQuery({
    queryKey: queryKeys.orders.list(params),
    queryFn: () => api.orders.list(params).then(res => res.data as OrderListResponse),
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => api.orders.get(id).then(res => res.data as Order),
    enabled: !!id,
  });
}

export function useOrderTracking(orderId: string) {
  return useQuery({
    queryKey: queryKeys.orders.tracking(orderId),
    queryFn: () => api.orders.getStatus(orderId).then(res => res.data as TrackingInfo),
    enabled: !!orderId,
    refetchInterval: 5000, // Poll every 5 seconds for live tracking
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { cancelledBy: string; cancellationReason?: string };
    }) => api.orders.cancel(id, data).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(id) });
    },
  });
}

export function useRateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: { orderRating: number; driverRating: number; comment?: string };
    }) => api.orders.rate(id, data).then(res => res.data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.detail(id) });
    },
  });
}

// Dispatch hooks
export function useDispatchOffers(params?: {
  orderId?: string;
  driverId?: string;
  status?: string;
  page?: number;
  size?: number;
}) {
  return useQuery({
    queryKey: queryKeys.dispatch.offers(params),
    queryFn: () => api.dispatch.listOffers(params).then(res => res.data as DispatchOffer[]),
  });
}

export function useDispatchTracking(orderId: string) {
  return useQuery({
    queryKey: queryKeys.dispatch.tracking(orderId),
    queryFn: () => api.dispatch.getTracking(orderId).then(res => res.data as TrackingInfo),
    enabled: !!orderId,
    refetchInterval: 5000,
  });
}

export function useAcceptOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (offerId: string) =>
      api.dispatch.respondToOffer(offerId, 'accept').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatch', 'offers'] });
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
    },
  });
}

export function useRejectOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (offerId: string) =>
      api.dispatch.respondToOffer(offerId, 'reject').then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatch', 'offers'] });
    },
  });
}

export function useUpdateDriverLocation() {
  return useMutation({
    mutationFn: (data: {
      latitude: number;
      longitude: number;
      accuracyM?: number;
      heading?: number;
      speedMps?: number;
    }) => api.dispatch.updateLocation(data).then(res => res.data),
  });
}

export function useSetDriverAvailability() {
  return useMutation({
    mutationFn: (isOnline: boolean) => api.dispatch.setAvailability(isOnline).then(res => res.data),
  });
}

// Payment hooks
export function useCreatePayment() {
  return useMutation({
    mutationFn: (data: {
      orderId: string;
      amount: number;
      currency: string;
      paymentMethodId: string;
    }) => api.payments.create(data).then(res => res.data),
  });
}

// Auth hooks
export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      api.auth.login(data).then(res => res.data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
    },
  });
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phone: string;
      role?: string;
    }) => api.auth.register(data).then(res => res.data),
  });
}

export function useRefreshToken() {
  return useMutation({
    mutationFn: () => api.auth.refresh().then(res => res.data),
  });
}
