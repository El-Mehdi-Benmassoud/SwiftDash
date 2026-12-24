/**
 * SwiftDash WebSocket / AsyncAPI event type definitions.
 * Matches contracts/frontend-api-needs.json websocket.event_definitions.
 * Transport-agnostic (SSE or WebSocket).
 */
/** Channel naming helpers */
export const Channels = {
    order: (orderId) => `order:${orderId}`,
    driver: (driverId) => `driver:${driverId}`,
    offers: (driverId) => `offers:driver:${driverId}`,
    user: (userId) => `user:${userId}`,
    adminOrders: 'order:*',
    adminDrivers: 'driver:*',
    outofstock: 'outbox.restaurant-menu-service',
};
//# sourceMappingURL=index.js.map