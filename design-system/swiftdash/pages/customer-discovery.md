# Customer Discovery Page Design Spec

**Route:** (customer)/discovery  
**Wave:** W2-01  
**Status:** MERGED

## 1. Layout

- **SafeArea**: Full screen with `react-native-safe-area-context` padding
- **Header**: "Restaurants" title, left-aligned, font-size-xl, font-weight-bold, color-foreground
- **Search Bar**: Full width, input-border border, input-background background, input-focus-ring focus ring, border-radius-md, placeholder color-muted-foreground
- **Filter Chips**: Horizontal scrollable row, badge-primary-background for active, badge-muted-background for inactive, 8px gap
- **Restaurant List**: Vertical FlatList, 16px content padding, 12px item gap

## 2. Components

### Restaurant Card
- **Container**: color-card background, border-radius-lg, padding-md, shadow
- **Image**: 80x80px, border-radius-sm, color-muted background
- **Name**: font-size-lg, font-weight-bold, color-foreground
- **Cuisine**: font-size-sm, color-muted-foreground
- **Delivery Fee**: font-size-sm, color-accent
- **Prep Time**: font-size-sm, color-accent
- **Online Badge**: badge-primary-background (online) / badge-destructive-background (closed)
- **Badge Text**: badge-primary-on / badge-on-destructive, font-size-xs

## 3. States

### Loading
- LoadingState component, centered, ActivityIndicator size="large", color-primary

### Error
- ErrorState component, message from API Error schema, Button variant="primary" for retry

### Empty
- EmptyState component, message "No restaurants found", color-muted-foreground

## 4. Interactions

- **Search**: TanStack Query, debounced 300ms, stale-while-revalidate 5 min
- **Filters**: Chip toggle, optimistic update, rollback on error
- **Pull-to-refresh**: RefreshControl, isRefreshing state
- **Restaurant Tap**: Navigate to (customer)/restaurants/[id]

## 5. Accessibility

- Touch targets >= 44px
- Contrast >= 4.5:1 for all text
- Accessibility labels on all interactive elements
- Reduced motion support for chip transitions

## 6. Design Tokens Used

- color-primary, color-secondary, color-accent
- color-foreground, color-muted-foreground
- color-background, color-card, color-muted
- color-border, color-destructive
- button-primary-background, badge-primary-background, badge-destructive-background
- spacing-xs, spacing-md, spacing-lg
- border-radius-sm, border-radius-md, border-radius-lg
- font-size-sm, font-size-md, font-size-lg, font-size-xl
- font-weight-normal, font-weight-medium, font-weight-bold, font-weight-semibold
