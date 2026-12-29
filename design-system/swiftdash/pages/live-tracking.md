# Customer Live-Tracking Page Design Spec

**Route:** (customer)/tracking  
**Wave:** W3-01  
**Status:** MERGED

## 1. Layout

- **SafeArea**: Full screen with react-native-safe-area-context padding
- **Map**: react-native-maps, full screen, restaurant marker, customer dropoff marker, animated driver marker, route polyline (out_for_delivery)
- **Header**: Order status, order ID, status pill badge
- **Status Timeline**: FSM steps (created → confirmed → preparing → ready_for_pickup → out_for_delivery → delivered)
- **Dynamic ETA**: Prep time + travel time, updated on dispatch/driver GPS events
- **Driver Marker**: Animated, updates on driver.location.updated WS events

## 2. Components

### Status Pill Badge
- badge-primary-background for active states
- badge-destructive-background for cancelled/failed
- badge-muted-background for pending states

### Route Polyline
- color-accent for route line
- color-primary for restaurant marker
- color-secondary for customer marker
- color-destructive for driver offline indicator

## 3. WebSocket Subscriptions

- order.status.changed (order:{orderId}): FSM timeline advance
- driver.location.updated (driver:{driverId}): Animated driver marker, heartbeat
- driver.offline: Stale indicator + reassignment notice

## 4. States

### Loading
- LoadingState for initial order fetch

### Error
- ErrorState with retry for order fetch

### Empty
- EmptyState for no active order

### Stale Driver
- Stale indicator when driver location older than TTL (30s)
- Offline banner with reconnect

### Reassignment
- Reassignment notice when driver goes offline

## 5. Interactions

- **Status Advance**: WS order.status.changed advances FSM timeline
- **Driver Location**: WS driver.location.updated updates animated marker
- **ETA Update**: Dynamic ETA recalculated on GPS updates
- **Reconnect**: WS reconnect on connection loss

## 6. Accessibility

- Touch targets >= 44px for all interactive elements
- Contrast >= 4.5:1 for all text
- Accessibility labels on map markers and status indicators
- Screen reader announcements for status changes
- Reduced motion support for driver marker animation

## 7. Design Tokens Used

- color-primary, color-secondary, color-accent, color-destructive
- color-foreground, color-muted-foreground
- color-background, color-card, color-muted
- color-border
- badge-primary-background, badge-destructive-background, badge-muted-background
- spacing-md, spacing-lg
- border-radius-md, border-radius-lg
- font-size-sm, font-size-md, font-size-lg
- font-weight-normal, font-weight-medium, font-weight-bold
