# Merchant Orders Page Design Spec

**Route:** (merchant)/orders  
**Wave:** W2-08  
**Status:** MERGED

## 1. Layout

- **SafeArea**: Full screen with react-native-safe-area-context padding
- **Header**: "Orders" title, font-size-xl, font-weight-bold, color-foreground
- **Filter Tabs**: created, confirmed, preparing, ready_for_pickup tabs
- **Order List**: Vertical FlatList, order cards with status badge

## 2. Components

### Order Card
- Card component, color-card background, border-radius-lg
- Order ID: font-size-md, font-weight-bold, color-foreground
- Customer Name: font-size-md, color-foreground
- Items: font-size-sm, color-muted-foreground
- Status Badge: badge-primary-background (created), badge-accent (confirmed), badge-muted (preparing), badge-primary (ready_for_pickup)
- Order Total: font-size-md, font-weight-bold, color-foreground

## 3. Actions

- **Accept Order**: POST /orders/{id}/fsm-transition (created → confirmed), MERCHANT-scoped
- **Confirm Preparation**: POST /orders/{id}/fsm-transition (confirmed → preparing)
- **Mark Ready**: POST /orders/{id}/fsm-transition (preparing → ready_for_pickup)
- **Cancel**: POST /orders/{id}/cancel, 409 handling

## 4. WebSocket Subscriptions

- order.status.changed (order:{orderId}): Status badge update, inbox count refresh

## 5. States

### Loading
- LoadingState centered over content

### Error
- ErrorState with retry button

### Empty
- EmptyState for "No orders"

### 409 Handling
- Invalid FSM transition shown inline
- Optimistic update with rollback

## 6. Accessibility

- Touch targets >= 44px for all action buttons
- Contrast >= 4.5:1 for all text
- Accessibility labels on all interactive elements
- Screen reader announcements for status changes

## 7. Design Tokens Used

- color-primary, color-accent, color-destructive
- color-foreground, color-muted-foreground
- color-background, color-card
- color-border
- badge-primary-background, badge-accent, badge-muted-background, badge-destructive-background
- spacing-md, spacing-lg
- border-radius-md, border-radius-lg
- font-size-sm, font-size-md, font-size-lg
- font-weight-normal, font-weight-medium, font-weight-bold
