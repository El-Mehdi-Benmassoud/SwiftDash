# Checkout Page Design Spec

**Route:** (customer)/checkout  
**Wave:** W2-04  
**Status:** MERGED

## 1. Layout

- **SafeArea**: Full screen with react-native-safe-area-context padding
- **Header**: "Checkout" title, font-size-xl, font-weight-bold, color-foreground
- **ScrollView**: Full height, content padding-md
- **Sections**: Delivery Address, Payment Method, Promo Code, Order Total, Place Order Button

## 2. Components

### Delivery Address Section
- Card component, color-card background
- Input placeholder "Delivery address", keyboardType default
- Button variant="secondary" for address selection

### Payment Method Section
- Card component, color-card background
- Input placeholder "Payment method", keyboardType default
- Badge for selected method status

### Promo Code Section
- Card component, color-card background
- Input placeholder "Promo code", keyboardType default
- Button variant="primary" for "Apply"
- Badge for applied promo status

### Order Total Section
- Card component, color-card background
- Line items: Subtotal, Delivery Fee, Tax, Tip, Promo Discount, Total
- Total: font-size-xl, font-weight-bold, color-foreground

### Place Order Button
- Button variant="primary", full width, disabled while submitting
- LoadingState during submission

## 3. States

### Loading
- LoadingState centered over content

### Error
- ErrorState with retry button

### Empty
- EmptyState for no delivery addresses

### Degraded Promo
- Promo validation unavailable: graceful degradation, order proceeds without discount

## 4. Interactions

- **Promo Validation**: POST /promotions/validate, optimistic apply, rollback on error
- **Place Order**: POST /cart/checkout, Saga reserves server-side, 409 handling
- **Payment Failure**: WS payment.failed / order.payment_failed, retry-payment UI

## 5. Accessibility

- Touch targets >= 44px
- Contrast >= 4.5:1
- Accessibility labels on all inputs and buttons
- Screen reader announcements for promo validation results

## 6. Design Tokens Used

- color-primary, color-accent, color-destructive
- color-foreground, color-muted-foreground
- color-background, color-card
- color-border
- button-primary-background, button-secondary-background
- input-background, input-border, input-focus-ring
- spacing-md, spacing-lg, spacing-xl
- border-radius-md, border-radius-lg
- font-size-sm, font-size-md, font-size-lg, font-size-xl
- font-weight-normal, font-weight-bold, font-weight-semibold
