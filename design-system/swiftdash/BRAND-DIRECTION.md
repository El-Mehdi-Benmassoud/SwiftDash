# SwiftDash Brand Direction

**Version:** 1.0.0-MVP  
**Platform:** SwiftDash

## 1. Brand Identity

SwiftDash is a DoorDash-style food & local delivery platform. The brand identity is built around warmth, speed, and reliability — colors and typography chosen to evoke appetite, trust, and efficiency.

## 2. Color Palette

| Role | Value | Usage |
|------|-------|-------|
| Primary | #EA580C | Brand primary — buttons, active states, focus rings |
| Secondary | #F97316 | Brand secondary — secondary actions, highlights |
| Accent | #2563EB | Brand accent — links, secondary CTAs |
| Background | #FFF7ED | Page backgrounds — warm, inviting |
| Card | #FFFFFF | Card surfaces — clean, elevated |
| Muted | #FDF4F0 | Muted surfaces — subtle separators |
| Foreground | #0F172A | Primary text — high readability |
| Muted Foreground | #475569 | Secondary text — de-emphasized info |
| Border | #FCEAE1 | Borders/outlines — subtle divisions |
| Destructive | #DC2626 | Errors, deletions, destructive actions |
| On-Destructive | #FFFFFF | Text on destructive background |
| Ring | #EA580C | Focus ring — keyboard navigation |

## 3. Typography

SwiftDash uses a clean, modern sans-serif stack optimized for readability on mobile:

| Size | Value | Usage |
|------|-------|-------|
| xs | 12px | Captions, small labels |
| sm | 14px | Secondary text, helper text |
| md | 16px | Body text, default |
| lg | 18px | Subheadings, important text |
| xl | 20px | Headings |
| 2xl | 24px | Page titles, hero text |

| Weight | Value | Usage |
|--------|-------|-------|
| normal | 400 | Body text |
| medium | 500 | Emphasized text |
| semibold | 600 | Subheadings |
| bold | 700 | Headings, important labels |

## 4. Brand Voice

- **Warm**: Friendly, approachable, human tone
- **Fast**: Concise, direct, no fluff
- **Reliable**: Clear, confident, trustworthy

## 5. Visual Principles

1. **Warmth first**: Orange primary (#EA580C) evokes appetite and energy
2. **Clarity**: High contrast (4.5:1+), legible typography
3. **Consistency**: All components use design tokens, no raw values
4. **Accessibility**: Touch targets >= 44px, contrast >= 4.5:1, reduced motion support

## 6. Color Usage Rules

- **Primary (#EA580C)**: Primary buttons, active states, focus rings, brand elements
- **Secondary (#F97316)**: Secondary actions, subtle highlights
- **Accent (#2563EB)**: Links, secondary CTAs, informational elements
- **Destructive (#DC2626)**: Error states, deletions, destructive confirmations
- **Background (#FFF7ED)**: Page backgrounds, warm foundation
- **Card (#FFFFFF)**: Elevated surfaces, content containers
- **Foreground (#0F172A)**: Primary text, maximum readability

## 7. Implementation

All brand values are implemented as design tokens in `apps/mobile/theme/`:

- `primitive-colors.ts` — raw color values
- `design-tokens.ts` — semantic color mappings
- `component-tokens.ts` — component-level token mappings

No raw hex values, raw spacing values, or raw font weights are permitted in production screens.
