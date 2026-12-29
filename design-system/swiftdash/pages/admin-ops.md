# Admin Live-Ops Dashboard Design Spec

**Route:** (admin)/dashboard  
**Wave:** W4-01  
**Status:** MERGED

## 1. Layout

- **SafeArea**: Full screen with react-native-safe-area-context padding
- **Header**: "Admin Dashboard" title, font-size-xl, font-weight-bold, color-foreground
- **WS Status Indicator**: Live/Offline dot, color-green for live, color-destructive for offline
- **Stats Row**: Four StatCard components (Active Orders, Drivers Online, Merchants Online, Pending Offers)
- **Alerts Section**: Active alerts list with driver.offline alerts
- **Auto-refresh**: 10s interval with WS override

## 2. Components

### StatCard
- Card component, color-card background, border-radius-lg
- Label: font-size-sm, color-muted-foreground
- Value: font-size-xl, font-weight-bold, color-foreground
- Center-aligned content

### Alerts List
- ListItem component per alert
- Badge variant="danger" for active alerts
- Alert type as title, alert message as subtitle

### WS Status Indicator
- Dot: 8x8px, border-radius-full
- color-primary for live, color-destructive for offline
- Label: "Live" / "Offline"

## 3. WebSocket Subscriptions

- order.status.changed (order:*): Stats refresh, ops board update
- driver.offline: Alert raised on ops board

## 4. API Endpoints

- GET /admin/dashboard/stats: active orders, drivers online, merchants online, alerts
- GET /dispatch/offers: pending-offer volume (status=offered)
- GET /actuator/gateway/routes: Route introspection

## 5. States

### Loading
- LoadingState centered over content

### Error
- ErrorState with retry button

### Empty
- EmptyState for "No active alerts"

### WS Offline
- WS status indicator shows Offline
- Auto-refresh continues as fallback

## 6. Interactions

- **Auto-refresh**: 10s interval, overridden by WS events
- **Manual Refresh**: Button triggers fetchStats()
- **WS Override**: WS events trigger immediate stats refresh

## 7. Accessibility

- Touch targets >= 44px for refresh button
- Contrast >= 4.5:1 for all text
- Accessibility labels on all interactive elements
- Screen reader announcements for WS alerts
- Reduced motion support for auto-refresh indicator

## 8. Design Tokens Used

- color-primary, color-accent, color-destructive
- color-foreground, color-muted-foreground
- color-background, color-card
- color-border
- badge-primary-background, badge-destructive-background
- spacing-md, spacing-lg
- border-radius-md, border-radius-lg
- font-size-sm, font-size-md, font-size-lg, font-size-xl
- font-weight-normal, font-weight-medium, font-weight-bold
