/**
 * SwiftDash WebSocket / AsyncAPI event type definitions.
 * Matches contracts/frontend-api-needs.json websocket.event_definitions.
 * Transport-agnostic (SSE or WebSocket).
 */
export interface EventEnvelope<T> {
    eventId: string;
    traceId?: string;
    sagaId?: string;
    schemaVersion: string;
    occurredAt: string;
    type: string;
    payload: T;
}
/** order.status.changed */
export interface OrderStatusChangedPayload {
    orderId: string;
    status: 'created' | 'confirmed' | 'preparing' | 'ready_for_pickup' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'completed' | 'cancelled' | 'payment_failed';
    previousStatus?: string;
    timestamp: string;
}
/** driver.location.updated */
export interface DriverLocationUpdatedPayload {
    driverUserId: string;
    latitude: number;
    longitude: number;
    accuracyM?: number;
    heading?: number;
    speedMps?: number;
    updatedAt: string;
    ttlSeconds: number;
}
/** driver.location.publish (client -> server) */
export interface DriverLocationPublishRequest {
    latitude: number;
    longitude: number;
    accuracyM?: number;
    heading?: number;
    speedMps?: number;
}
/** dispatch.offer.created */
export interface DispatchOfferCreatedPayload {
    offerId: string;
    dispatchId: string;
    driverUserId: string;
    status: 'offered';
    payout: number;
    etaMin: number;
    expiresAt: string;
    restaurantName: string;
    pickupAddress: string;
    dropoffAddress: string;
}
/** dispatch.offer.responded */
export interface DispatchOfferRespondedPayload {
    offerId: string;
    driverUserId: string;
    response: 'accept' | 'reject';
    respondedAt: string;
}
/** dispatch.offer.expired */
export interface DispatchOfferExpiredPayload {
    offerId: string;
    driverUserId: string;
    expiredAt: string;
}
/** outofstock.item */
export interface OutOfStockItemPayload {
    menuItemId: string;
    restaurantId: string;
    isOutOfStock: boolean;
    timestamp: string;
}
/** payment.failed */
export interface PaymentFailedPayload {
    orderId: string;
    paymentId: string;
    reason: string;
    timestamp: string;
}
/** driver.offline */
export interface DriverOfflinePayload {
    driverUserId: string;
    orderId?: string;
    timestamp: string;
}
/** notification.created */
export interface NotificationCreatedPayload {
    notificationId: string;
    userId: string;
    type: string;
    title: string;
    body: string;
    data?: Record<string, unknown>;
    createdAt: string;
}
/** subscribe (client -> server) */
export interface SubscribeRequest {
    channels: string[];
    authToken: string;
}
/** Subscribe response (server -> client) */
export interface SubscribeResponse {
    success: boolean;
    subscribedChannels: string[];
    error?: string;
}
/** Unsubscribe request (client -> server) */
export interface UnsubscribeRequest {
    channels: string[];
}
/** Ping/heartbeat (both directions) */
export interface PingRequest {
    timestamp: string;
}
export interface PingResponse {
    timestamp: string;
}
/** Channel naming helpers */
export declare const Channels: {
    readonly order: (orderId: string) => string;
    readonly driver: (driverId: string) => string;
    readonly offers: (driverId: string) => string;
    readonly user: (userId: string) => string;
    readonly adminOrders: "order:*";
    readonly adminDrivers: "driver:*";
    readonly outofstock: "outbox.restaurant-menu-service";
};
//# sourceMappingURL=index.d.ts.map