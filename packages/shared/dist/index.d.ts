export declare const API_BASE_URL: string;
export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: 'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN';
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface Restaurant {
    id: string;
    name: string;
    cuisine: string;
    deliveryFee: number;
    minOrder: number;
    avgPrepMin: number;
    isOnline: boolean;
    isActive: boolean;
    imageUrl?: string;
}
export interface MenuCategory {
    id: string;
    restaurantId: string;
    name: string;
    description?: string;
    sortOrder: number;
    isAvailable: boolean;
}
export interface MenuCategoryCreateRequest {
    restaurantId: string;
    name: string;
    description?: string;
    sortOrder?: number;
}
export interface MenuCategoryUpdateRequest {
    name?: string;
    description?: string;
    sortOrder?: number;
}
export interface MenuItem {
    id: string;
    categoryId: string;
    name: string;
    description: string;
    price: number;
    isAvailable: boolean;
    isOutOfStock: boolean;
    imageUrl?: string;
    sortOrder: number;
}
export interface MenuItemCreateRequest {
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    sortOrder?: number;
}
export interface MenuItemUpdateRequest {
    name?: string;
    description?: string;
    price?: number;
    imageUrl?: string;
    sortOrder?: number;
}
export interface AvailabilityRequest {
    isOnline: boolean;
}
export interface CartItem {
    id: string;
    menuItemId: string;
    quantity: number;
    unitPrice: number;
    notes?: string;
}
export interface CartItemRequest {
    menuItemId: string;
    quantity: number;
    notes?: string;
}
export interface CartItemUpdateRequest {
    quantity: number;
}
export interface Cart {
    id: string;
    userId: string;
    restaurantId: string;
    version: number;
    items: CartItem[];
    updatedAt: string;
}
export interface CartItemRequest {
    menuItemId: string;
    quantity: number;
    notes?: string;
}
export interface CartItemUpdateRequest {
    quantity: number;
}
export interface CheckoutRequest {
    idempotencyKey: string;
    deliveryAddress: string;
    tip?: number;
    promoCode?: string;
    paymentMethodId: string;
}
export interface CancelRequest {
    cancelledBy: 'customer' | 'merchant' | 'driver' | 'system';
    cancellationReason?: string;
}
export interface FsmTransitionRequest {
    to: 'confirmed' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'completed' | 'cancelled' | 'payment_failed';
    actor?: string;
}
export interface OrderStatusResponse {
    orderId: string;
    status: string;
    paymentStatus: string;
    etaMin?: number;
    driverLocationUrl?: string;
}
export interface PaginatedOrders {
    content: Order[];
    total: number;
    page: number;
    size: number;
}
export interface PaginatedMenuCategories {
    content: MenuCategory[];
    total: number;
    page: number;
    size: number;
}
export interface PaginatedMenuItems {
    content: MenuItem[];
    total: number;
    page: number;
    size: number;
}
export interface User {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: 'CUSTOMER' | 'MERCHANT' | 'DRIVER' | 'ADMIN';
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}
export interface Restaurant {
    id: string;
    name: string;
    cuisine: string;
    deliveryFee: number;
    minOrder: number;
    avgPrepMin: number;
    isOnline: boolean;
    isActive: boolean;
    imageUrl?: string;
    coverageZoneId?: string;
}
export interface MenuItem {
    id: string;
    categoryId: string;
    name: string;
    description: string;
    price: number;
    isAvailable: boolean;
    isOutOfStock: boolean;
    imageUrl?: string;
    sortOrder: number;
}
export interface CartItem {
    id: string;
    menuItemId: string;
    quantity: number;
    unitPrice: number;
    notes?: string;
}
export interface Order {
    id: string;
    status: string;
    subtotal: number;
    deliveryFee: number;
    tax: number;
    tip: number;
    total: number;
    paymentStatus: string;
    items: CartItem[];
    createdAt: string;
}
export interface CancelRequest {
    cancelledBy: 'customer' | 'merchant' | 'driver' | 'system';
    cancellationReason?: string;
}
export interface FsmTransitionRequest {
    to: 'confirmed' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'completed' | 'cancelled' | 'payment_failed';
    actor?: string;
}
export interface OrderStatusResponse {
    orderId: string;
    status: string;
    paymentStatus: string;
    etaMin?: number;
    driverLocationUrl?: string;
}
export interface PaginatedOrders {
    content: Order[];
    total: number;
    page: number;
    size: number;
}
export interface PaginatedMenuCategories {
    content: MenuCategory[];
    total: number;
    page: number;
    size: number;
}
export interface PaginatedMenuItems {
    content: MenuItem[];
    total: number;
    page: number;
    size: number;
}
export interface MenuCategory {
    id: string;
    restaurantId: string;
    name: string;
    description?: string;
    sortOrder: number;
    isAvailable: boolean;
}
export interface MenuCategoryCreateRequest {
    restaurantId: string;
    name: string;
    description?: string;
    sortOrder?: number;
}
export interface MenuCategoryUpdateRequest {
    name?: string;
    description?: string;
    sortOrder?: number;
}
export interface MenuItemCreateRequest {
    categoryId: string;
    name: string;
    description?: string;
    price: number;
    imageUrl?: string;
    sortOrder?: number;
}
export interface MenuItemUpdateRequest {
    name?: string;
    description?: string;
    price?: number;
    imageUrl?: string;
    sortOrder?: number;
}
export interface AvailabilityRequest {
    isOnline: boolean;
}
export interface CartItemRequest {
    menuItemId: string;
    quantity: number;
    notes?: string;
}
export interface CartItemUpdateRequest {
    quantity: number;
}
export interface CartItem {
    id: string;
    menuItemId: string;
    quantity: number;
    unitPrice: number;
    notes?: string;
}
export interface CartItemRequest {
    menuItemId: string;
    quantity: number;
    notes?: string;
}
export interface CartItemUpdateRequest {
    quantity: number;
}
export interface Cart {
    id: string;
    userId: string;
    restaurantId: string;
    version: number;
    items: CartItem[];
    updatedAt: string;
}
export interface CartItemRequest {
    menuItemId: string;
    quantity: number;
    notes?: string;
}
export interface CartItemUpdateRequest {
    quantity: number;
}
export interface CheckoutRequest {
    idempotencyKey: string;
    deliveryAddress: string;
    tip?: number;
    promoCode?: string;
    paymentMethodId: string;
}
export interface CancelRequest {
    cancelledBy: 'customer' | 'merchant' | 'driver' | 'system';
    cancellationReason?: string;
}
export interface FsmTransitionRequest {
    to: 'confirmed' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'completed' | 'cancelled' | 'payment_failed';
    actor?: string;
}
export interface OrderStatusResponse {
    orderId: string;
    status: string;
    paymentStatus: string;
    etaMin?: number;
    driverLocationUrl?: string;
}
export interface PaginatedOrders {
    content: Order[];
    total: number;
    page: number;
    size: number;
}
export interface PaginatedMenuCategories {
    content: MenuCategory[];
    total: number;
    page: number;
    size: number;
}
export interface PaginatedMenuItems {
    content: MenuItem[];
    total: number;
    page: number;
    size: number;
}
export interface Order {
    id: string;
    status: string;
    subtotal: number;
    deliveryFee: number;
    tax: number;
    tip: number;
    total: number;
    paymentStatus: string;
    items: CartItem[];
    createdAt: string;
}
export * from './events/index';
//# sourceMappingURL=index.d.ts.map