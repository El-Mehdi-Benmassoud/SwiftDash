import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '../../store/auth';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';

/**
 * Creates the base axios instance with interceptors for auth.
 * This is the main entry point for all API calls.
 */
function createApiClient(): AxiosInstance {
  const client = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      'Content-Type': 'application/json',
    },
    timeout: 30000,
  });

  // Request interceptor: inject Bearer token
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const accessToken = useAuthStore.getState().accessToken;
      if (accessToken && config.headers) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    },
    error => Promise.reject(error)
  );

  // Response interceptor: handle 401 -> refresh token
  let isRefreshing = false;
  let failedQueue: Array<{
    resolve: (value: unknown) => void;
    reject: (reason: unknown) => void;
  }> = [];

  const processQueue = (error: unknown, token: string | null = null) => {
    failedQueue.forEach(prom => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(token);
      }
    });
    failedQueue = [];
  };

  client.interceptors.response.use(
    response => response,
    async error => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          })
            .then(token => {
              if (originalRequest.headers) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              return client(originalRequest);
            })
            .catch(err => Promise.reject(err));
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {
          const { refreshSession } = useAuthStore.getState();
          const newToken = await refreshSession();
          processQueue(null, newToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          return client(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          useAuthStore.getState().logout();
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
}

export const apiClient = createApiClient();

/**
 * Typed API methods for each service
 */
export const api = {
  // Auth
  auth: {
    register: (data: {
      email: string;
      password: string;
      firstName: string;
      lastName: string;
      phone: string;
      role?: string;
    }) => apiClient.post('/auth/register', data),
    login: (data: { email: string; password: string }) => apiClient.post('/auth/login', data),
    refresh: () => apiClient.post('/auth/refresh'),
    me: () => apiClient.get('/auth/me'),
  },

  // Restaurants
  restaurants: {
    list: (params?: { page?: number; size?: number; cuisine?: string; isOnline?: boolean }) =>
      apiClient.get('/restaurants', { params }),
    get: (id: string) => apiClient.get(`/restaurants/${id}`),
    setAvailability: (id: string, isOnline: boolean) =>
      apiClient.patch(`/restaurants/${id}/availability`, { isOnline }),
  },

  // Menu
  menu: {
    listCategories: (restaurantId: string, params?: { page?: number; size?: number }) =>
      apiClient.get('/menu/categories', { params: { restaurantId, ...params } }),
    listItems: (params?: {
      restaurantId?: string;
      categoryId?: string;
      availableOnly?: boolean;
      page?: number;
      size?: number;
    }) => apiClient.get('/menu/items', { params }),
    createCategory: (data: {
      restaurantId: string;
      name: string;
      description?: string;
      sortOrder?: number;
    }) => apiClient.post('/menu/categories', data),
    updateCategory: (
      id: string,
      data: { name?: string; description?: string; sortOrder?: number }
    ) => apiClient.patch(`/menu/categories/${id}`, data),
    deleteCategory: (id: string) => apiClient.delete(`/menu/categories/${id}`),
    createItem: (data: {
      categoryId: string;
      name: string;
      price: number;
      description?: string;
      imageUrl?: string;
      sortOrder?: number;
    }) => apiClient.post('/menu/items', data),
    updateItem: (
      id: string,
      data: {
        name?: string;
        price?: number;
        description?: string;
        imageUrl?: string;
        sortOrder?: number;
      }
    ) => apiClient.patch(`/menu/items/${id}`, data),
    deleteItem: (id: string) => apiClient.delete(`/menu/items/${id}`),
    setAvailability: (id: string, isAvailable: boolean) =>
      apiClient.patch(`/menu/items/${id}/availability`, { isOnline: isAvailable }),
  },

  // Cart
  cart: {
    get: () => apiClient.get('/cart'),
    addItem: (data: { menuItemId: string; quantity: number; notes?: string }) =>
      apiClient.post('/cart/items', data),
    updateItem: (itemId: string, quantity: number) =>
      apiClient.patch(`/cart/items/${itemId}`, { quantity }),
    removeItem: (itemId: string) => apiClient.delete(`/cart/items/${itemId}`),
    checkout: (data: {
      idempotencyKey: string;
      deliveryAddress: string;
      tip?: number;
      promoCode?: string;
      paymentMethodId: string;
    }) => apiClient.post('/cart/checkout', data),
  },

  // Orders
  orders: {
    list: (params?: { status?: string; page?: number; size?: number }) =>
      apiClient.get('/orders', { params }),
    get: (id: string) => apiClient.get(`/orders/${id}`),
    cancel: (id: string, data: { cancelledBy: string; cancellationReason?: string }) =>
      apiClient.post(`/orders/${id}/cancel`, data),
    fsmTransition: (id: string, to: string, actor?: string) =>
      apiClient.post(`/orders/${id}/fsm-transition`, { to, actor }),
    getStatus: (id: string) => apiClient.get(`/orders/${id}/status`),
    submitPOD: (id: string, data: { pin?: string; photoUrl?: string }) =>
      apiClient.post(`/orders/${id}/pod`, data),
    rate: (id: string, data: { orderRating: number; driverRating: number; comment?: string }) =>
      apiClient.post(`/orders/${id}/rating`, data),
  },

  // Payments
  payments: {
    create: (data: {
      orderId: string;
      amount: number;
      currency: string;
      paymentMethodId: string;
    }) => apiClient.post('/payments', data),
    get: (id: string) => apiClient.get(`/payments/${id}`),
    refund: (id: string, amount: number, reason: string) =>
      apiClient.post(`/payments/${id}/refund`, { amount, reason }),
    listRefunds: (params?: { page?: number; size?: number }) =>
      apiClient.get('/refunds', { params }),
    webhook: (data: unknown) => apiClient.post('/payments/webhooks', data),
  },

  // Dispatch/Location
  dispatch: {
    updateLocation: (data: {
      latitude: number;
      longitude: number;
      accuracyM?: number;
      heading?: number;
      speedMps?: number;
    }) => apiClient.post('/dispatch/location', data),
    getLocation: (driverId: string) => apiClient.get(`/dispatch/location/${driverId}`),
    findNearby: (params: {
      longitude: number;
      latitude: number;
      radiusKm?: number;
      zoneId?: string;
      page?: number;
      size?: number;
    }) => apiClient.get('/dispatch/nearby', { params }),
    listOffers: (params?: {
      orderId?: string;
      driverId?: string;
      status?: string;
      page?: number;
      size?: number;
    }) => apiClient.get('/dispatch/offers', { params }),
    getOffer: (offerId: string) => apiClient.get(`/dispatch/offers/${offerId}`),
    respondToOffer: (offerId: string, response: 'accept' | 'reject') =>
      apiClient.post(`/dispatch/offers/${offerId}/respond`, { response }),
    getTracking: (orderId: string) => apiClient.get(`/dispatch/tracking/${orderId}`),
    recordEvent: (
      dispatchId: string,
      data: { event: 'arrived_at_merchant' | 'picked_up' | 'out_for_delivery'; timestamp?: string }
    ) => apiClient.post(`/dispatches/${dispatchId}/events`, data),
    setAvailability: (isOnline: boolean) =>
      apiClient.patch('/dispatch/drivers/me/availability', { isOnline }),
  },

  // Notifications
  notifications: {
    list: (params?: { page?: number; size?: number }) =>
      apiClient.get('/notifications', { params }),
    get: (id: string) => apiClient.get(`/notifications/${id}`),
    markRead: (id: string) => apiClient.patch(`/notifications/${id}/read`),
    getPreferences: () => apiClient.get('/notifications/preferences'),
    updatePreferences: (data: Record<string, unknown>) =>
      apiClient.patch('/notifications/preferences', data),
  },

  // Admin
  admin: {
    listZones: (params?: { page?: number; size?: number }) =>
      apiClient.get('/admin/zones', { params }),
    createZone: (data: {
      name: string;
      coveragePolygon: object;
      baseDeliveryFee: number;
      isActive?: boolean;
    }) => apiClient.post('/admin/zones', data),
    updateZone: (
      id: string,
      data: {
        name?: string;
        coveragePolygon?: object;
        baseDeliveryFee?: number;
        isActive?: boolean;
      }
    ) => apiClient.put(`/admin/zones/${id}`, data),
    deleteZone: (id: string) => apiClient.delete(`/admin/zones/${id}`),
    listPromotions: (params?: { page?: number; size?: number }) =>
      apiClient.get('/admin/promotions', { params }),
    createPromotion: (data: {
      code: string;
      discountType: 'percent' | 'fixed';
      discountValue: number;
      minOrder?: number;
      maxDiscount?: number;
      startsAt: string;
      expiresAt: string;
      isActive?: boolean;
      usageLimit?: number;
    }) => apiClient.post('/admin/promotions', data),
    updatePromotion: (
      id: string,
      data: {
        code?: string;
        discountType?: 'percent' | 'fixed';
        discountValue?: number;
        minOrder?: number;
        maxDiscount?: number;
        startsAt?: string;
        expiresAt?: string;
        isActive?: boolean;
        usageLimit?: number;
      }
    ) => apiClient.put(`/admin/promotions/${id}`, data),
    deletePromotion: (id: string) => apiClient.delete(`/admin/promotions/${id}`),
    validatePromotion: (code: string, orderTotal: number) =>
      apiClient.post('/promotions/validate', { code, orderTotal }),
    getThrottling: () => apiClient.get('/admin/throttling'),
    updateThrottling: (data: Array<{ role: string; path: string; rpm: number; burst: number }>) =>
      apiClient.put('/admin/throttling', data),
    listUsers: (params?: { role?: string; isActive?: boolean; page?: number; size?: number }) =>
      apiClient.get('/admin/users', { params }),
    updateUser: (id: string, data: { role?: string; isActive?: boolean }) =>
      apiClient.patch(`/admin/users/${id}`, data),
    getDashboardStats: () => apiClient.get('/admin/dashboard/stats'),
  },
};
