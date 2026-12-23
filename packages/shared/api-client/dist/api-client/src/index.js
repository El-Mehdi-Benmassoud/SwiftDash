import axios from 'axios';
import { useAuthStore } from '../../store/auth';
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';
/**
 * Creates the base axios instance with interceptors for auth.
 * This is the main entry point for all API calls.
 */
function createApiClient() {
    const client = axios.create({
        baseURL: API_BASE_URL,
        headers: {
            'Content-Type': 'application/json',
        },
        timeout: 30000,
    });
    // Request interceptor: inject Bearer token
    client.interceptors.request.use((config) => {
        const accessToken = useAuthStore.getState().accessToken;
        if (accessToken && config.headers) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
        return config;
    }, error => Promise.reject(error));
    // Response interceptor: handle 401 -> refresh token
    let isRefreshing = false;
    let failedQueue = [];
    const processQueue = (error, token = null) => {
        failedQueue.forEach(prom => {
            if (error) {
                prom.reject(error);
            }
            else {
                prom.resolve(token);
            }
        });
        failedQueue = [];
    };
    client.interceptors.response.use(response => response, async (error) => {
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
            }
            catch (refreshError) {
                processQueue(refreshError, null);
                useAuthStore.getState().logout();
                return Promise.reject(refreshError);
            }
            finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    });
    return client;
}
export const apiClient = createApiClient();
/**
 * Typed API methods for each service
 */
export const api = {
    // Auth
    auth: {
        register: (data) => apiClient.post('/auth/register', data),
        login: (data) => apiClient.post('/auth/login', data),
        refresh: () => apiClient.post('/auth/refresh'),
        me: () => apiClient.get('/auth/me'),
    },
    // Restaurants
    restaurants: {
        list: (params) => apiClient.get('/restaurants', { params }),
        get: (id) => apiClient.get(`/restaurants/${id}`),
        setAvailability: (id, isOnline) => apiClient.patch(`/restaurants/${id}/availability`, { isOnline }),
    },
    // Menu
    menu: {
        listCategories: (restaurantId, params) => apiClient.get('/menu/categories', { params: { restaurantId, ...params } }),
        listItems: (params) => apiClient.get('/menu/items', { params }),
        createCategory: (data) => apiClient.post('/menu/categories', data),
        updateCategory: (id, data) => apiClient.patch(`/menu/categories/${id}`, data),
        deleteCategory: (id) => apiClient.delete(`/menu/categories/${id}`),
        createItem: (data) => apiClient.post('/menu/items', data),
        updateItem: (id, data) => apiClient.patch(`/menu/items/${id}`, data),
        deleteItem: (id) => apiClient.delete(`/menu/items/${id}`),
        setAvailability: (id, isAvailable) => apiClient.patch(`/menu/items/${id}/availability`, { isOnline: isAvailable }),
    },
    // Cart
    cart: {
        get: () => apiClient.get('/cart'),
        addItem: (data) => apiClient.post('/cart/items', data),
        updateItem: (itemId, quantity) => apiClient.patch(`/cart/items/${itemId}`, { quantity }),
        removeItem: (itemId) => apiClient.delete(`/cart/items/${itemId}`),
        checkout: (data) => apiClient.post('/cart/checkout', data),
    },
    // Orders
    orders: {
        list: (params) => apiClient.get('/orders', { params }),
        get: (id) => apiClient.get(`/orders/${id}`),
        cancel: (id, data) => apiClient.post(`/orders/${id}/cancel`, data),
        fsmTransition: (id, to, actor) => apiClient.post(`/orders/${id}/fsm-transition`, { to, actor }),
        getStatus: (id) => apiClient.get(`/orders/${id}/status`),
        submitPOD: (id, data) => apiClient.post(`/orders/${id}/pod`, data),
        rate: (id, data) => apiClient.post(`/orders/${id}/rating`, data),
    },
    // Payments
    payments: {
        create: (data) => apiClient.post('/payments', data),
        get: (id) => apiClient.get(`/payments/${id}`),
        refund: (id, amount, reason) => apiClient.post(`/payments/${id}/refund`, { amount, reason }),
        listRefunds: (params) => apiClient.get('/refunds', { params }),
        webhook: (data) => apiClient.post('/payments/webhooks', data),
    },
    // Dispatch/Location
    dispatch: {
        updateLocation: (data) => apiClient.post('/dispatch/location', data),
        getLocation: (driverId) => apiClient.get(`/dispatch/location/${driverId}`),
        findNearby: (params) => apiClient.get('/dispatch/nearby', { params }),
        listOffers: (params) => apiClient.get('/dispatch/offers', { params }),
        getOffer: (offerId) => apiClient.get(`/dispatch/offers/${offerId}`),
        respondToOffer: (offerId, response) => apiClient.post(`/dispatch/offers/${offerId}/respond`, { response }),
        getTracking: (orderId) => apiClient.get(`/dispatch/tracking/${orderId}`),
        recordEvent: (dispatchId, data) => apiClient.post(`/dispatches/${dispatchId}/events`, data),
        setAvailability: (isOnline) => apiClient.patch('/dispatch/drivers/me/availability', { isOnline }),
    },
    // Notifications
    notifications: {
        list: (params) => apiClient.get('/notifications', { params }),
        get: (id) => apiClient.get(`/notifications/${id}`),
        markRead: (id) => apiClient.patch(`/notifications/${id}/read`),
        getPreferences: () => apiClient.get('/notifications/preferences'),
        updatePreferences: (data) => apiClient.patch('/notifications/preferences', data),
    },
    // Admin
    admin: {
        listZones: (params) => apiClient.get('/admin/zones', { params }),
        createZone: (data) => apiClient.post('/admin/zones', data),
        updateZone: (id, data) => apiClient.put(`/admin/zones/${id}`, data),
        deleteZone: (id) => apiClient.delete(`/admin/zones/${id}`),
        listPromotions: (params) => apiClient.get('/admin/promotions', { params }),
        createPromotion: (data) => apiClient.post('/admin/promotions', data),
        updatePromotion: (id, data) => apiClient.put(`/admin/promotions/${id}`, data),
        deletePromotion: (id) => apiClient.delete(`/admin/promotions/${id}`),
        validatePromotion: (code, orderTotal) => apiClient.post('/promotions/validate', { code, orderTotal }),
        getThrottling: () => apiClient.get('/admin/throttling'),
        updateThrottling: (data) => apiClient.put('/admin/throttling', data),
        listUsers: (params) => apiClient.get('/admin/users', { params }),
        updateUser: (id, data) => apiClient.patch(`/admin/users/${id}`, data),
        getDashboardStats: () => apiClient.get('/admin/dashboard/stats'),
    },
};
//# sourceMappingURL=index.js.map