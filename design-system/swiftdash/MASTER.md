# SwiftDash Design System — MASTER.md

**Version:** 1.0.0-MVP  
**Platform:** SwiftDash — DoorDash-style food & local delivery platform  
**Panels:** Customer, Merchant, Driver, Admin  
**Tech Stack:** React Native (TypeScript, Expo Router, TanStack Query, Zustand, react-native-maps, expo-secure-store)

## 1. Token Architecture (Three-Layer)

The SwiftDash design system uses a three-layer token architecture:

### Layer 1: Primitive Tokens
Raw values sourced from the design palette. Stored in `apps/mobile/theme/primitive-colors.ts`.

| Token | Value | Description |
|-------|-------|-------------|
| color-primary | #EA580C | Orange-600 — primary brand color |
| color-on-primary | #000000 | Text on primary background |
| color-secondary | #F97316 | Orange-500 — secondary brand color |
| color-on-secondary | #000000 | Text on secondary background |
| color-accent | #2563EB | Blue-600 — accent color |
| color-on-accent | #FFFFFF | Text on accent background |
| color-background | #FFF7ED | Orange-50 — page background |
| color-card | #FFFFFF | Card surface background |
| color-muted | #FDF4F0 | Orange-100 — muted surface |
| color-foreground | #0F172A | Slate-900 — primary text |
| color-muted-foreground | #475569 | Slate-600 — secondary text |
| color-border | #FCEAE1 | Orange-100-ish — borders/outlines |
| color-destructive | #DC2626 | Red-600 — destructive actions |
| color-on-destructive | #FFFFFF | Text on destructive background |
| color-ring | #EA580C | Orange-600 — focus ring |

### Layer 2: Semantic Tokens
Maps semantic names to primitive values. Stored in `apps/mobile/theme/design-tokens.ts`.

| Token | Value | Usage |
|-------|-------|-------|
| color-background | #FFF7ED | Page backgrounds |
| color-card | #FFFFFF | Card surfaces |
| color-muted | #FDF4F0 | Muted surfaces |
| color-foreground | #0F172A | Primary text |
| color-muted-foreground | #475569 | Secondary text |
| color-border | #FCEAE1 | Borders/outlines |
| color-primary | #EA580C | Primary interactive |
| color-primary-hover | #c2410c | Primary hover state |
| color-accent | #2563EB | Accent interactive |
| color-on-accent | #FFFFFF | Text on accent |
| color-destructive | #DC2626 | Destructive/error |
| color-on-destructive | #FFFFFF | Text on destructive |
| color-ring | #EA580C | Focus ring |

### Layer 3: Component Tokens
Component-level tokens derived from semantic colors. Stored in `apps/mobile/theme/component-tokens.ts`.

| Token | Value | Usage |
|-------|-------|-------|
| button-primary-background | #EA580C | Primary button background |
| button-primary-on | #000000 | Primary button text/icon |
| button-primary-hover | #c2410c | Primary button hover |
| button-secondary-background | transparent | Secondary button background |
| button-secondary-border | #EA580C | Secondary button border |
| button-secondary-on | #EA580C | Secondary button text/icon |
| card-background | #FFFFFF | Card background |
| card-foreground | #0F172A | Card text |
| input-background | #FFFFFF | Input background |
| input-border | #FCEAE1 | Input border |
| input-focus-ring | #EA580C | Input focus ring |
| badge-primary-background | #EA580C | Primary badge background |
| badge-primary-on | #000000 | Primary badge text |
| badge-muted-background | #FDF4F0 | Muted badge background |
| badge-muted-foreground | #475569 | Muted badge text |
| badge-destructive-background | #DC2626 | Destructive badge background |
| badge-destructive-on | #FFFFFF | Destructive badge text |

## 2. Spacing & Typography Scale

| Token | Value | Usage |
|-------|-------|-------|
| spacing-xs | 4px | Extra small spacing |
| spacing-sm | 8px | Small spacing |
| spacing-md | 16px | Medium spacing |
| spacing-lg | 24px | Large spacing |
| spacing-xl | 32px | Extra large spacing |
| font-size-xs | 12px | Extra small text |
| font-size-sm | 14px | Small text |
| font-size-md | 16px | Medium text |
| font-size-lg | 18px | Large text |
| font-size-xl | 20px | Extra large text |
| font-size-2xl | 24px | 2x large text |
| font-weight-normal | 400 | Normal font weight |
| font-weight-medium | 500 | Medium font weight |
| font-weight-semibold | 600 | Semibold font weight |
| font-weight-bold | 700 | Bold font weight |
| border-radius-sm | 8px | Small border radius |
| border-radius-md | 12px | Medium border radius |
| border-radius-lg | 16px | Large border radius |

## 3. Design Rules (Non-Negotiable)

1. **No raw hex values** in production screens — all colors must come from `PRIMITIVE_COLORS` → `SEMANTIC_COLORS` → `COMPONENT_TOKENS`
2. **No raw font weights** — use token values (`'400'`, `'500'`, `'600'`, `'700'`)
3. **No raw spacing values** — use theme-defined spacing tokens
4. **Touch targets >= 44px** for accessibility
5. **Contrast ratios >= 4.5:1** for normal text, >= 3:1 for large text (WCAG 2.2 AA)
6. **Color is not the only means** of conveying information
7. **Reduced motion** support required
8. **SafeArea** padding required on all screens
9. **All screens** must have loading, error, and empty states
10. **All screens** must use design-system atoms (Button, Input, Card, ListItem, Badge, LoadingState, ErrorState, EmptyState)

## 4. Component Library

Shared ui-kit components re-exported via `apps/mobile/components/ui/`:
- Button — primary, secondary, outline variants
- Input — text input with label, error state
- Card — container with shadow
- ListItem — list row with title/subtitle
- Badge — status badge (primary, muted, destructive)
- LoadingState — loading spinner
- ErrorState — error with retry
- EmptyState — empty state with message

## 5. Color Palette Reference

```
Primary:   #EA580C (orange-600)
Secondary: #F97316 (orange-500)
Accent:    #2563EB (blue-600)
Background:#FFF7ED (orange-50)
Card:      #FFFFFF
Muted:     #FDF4F0 (orange-100)
Foreground:#0F172A (slate-900)
MutedFG:   #475569 (slate-600)
Border:    #FCEAE1
Destructive:#DC2626 (red-600)
```
