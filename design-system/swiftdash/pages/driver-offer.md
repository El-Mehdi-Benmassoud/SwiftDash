# Driver Offer Page Design Spec

**Route:** (driver)/offers  
**Wave:** W3-03  
**Status:** MERGED

## 1. Layout

- **SafeArea**: Full screen with react-native-safe-area-context padding
- **Header**: "Offers" title, font-size-xl, font-weight-bold, color-foreground
- **Offer List**: Vertical FlatList, offer cards with countdown timer

## 2. Components

### Offer Card
- Card component, color-card background, border-radius-lg
- Restaurant Name: font-size-md, font-weight-bold, color-foreground
- Payout: font-size-lg, font-weight-bold, color-accent
- ETA: font-size-sm, color-muted-foreground
- Countdown: font-size-md, font-weight-bold, color-primary (60s TTL)
- Accept/Reject Buttons: side by side, accept = badge-primary-background, reject = badge-destructive-background

## 3. WebSocket Subscriptions

- dispatch.offer.created (offers:driver:{driverId}): Push offer with 60s countdown TTL
- dispatch.offer.responded: Dismiss accepted/rejected offers
- dispatch.offer.expired: Dismiss stale offers

## 4. States

### Loading
- LoadingState for initial offers fetch

### Error
- ErrorState with retry button

### Empty
- EmptyState for "No available offers"

### Offer Expired
- Offer card dimmed, buttons disabled
- Reassignment notice if applicable

### Double Accept Guard
- max_concurrent_offers=1: Prevent double-accept
- Second accept attempt shows inline error

## 5. Interactions

- **Accept Offer**: POST /dispatch/offers/{id}/respond (response: accept)
- **Reject Offer**: POST /dispatch/offers/{id}/respond (response: reject)
- **Countdown**: 60s TTL, auto-expire on timeout

## 6. Accessibility

- Touch targets >= 44px for accept/reject buttons
- Contrast >= 4.5:1 for all text
- Accessibility labels on all buttons
- Countdown announced to screen readers

## 7. Design Tokens Used

- color-primary, color-accent, color-destructive
- color-foreground, color-muted-foreground
- color-background, color-card
- color-border
- badge-primary-background, badge-destructive-background
- spacing-md, spacing-lg
- border-radius-md, border-radius-lg
- font-size-sm, font-size-md, font-size-lg
- font-weight-normal, font-weight-medium, font-weight-bold
