# SwiftDash Design Review — 7-Phase Process

## Overview

The SwiftDash design review is a 7-phase gating process that all UI screens must pass
before being merged to `main`. Each phase has specific criteria, and any "Blocker"
or "High" severity finding blocks the merge.

## The 7 Phases

| Phase | Name | Focus | Gate Severity |
|-------|------|-------|---------------|
| 1 | Layout | Grid, alignment, SafeArea, touch targets (>=44px) | Blocker |
| 2 | Typography | Font sizes, weights, line heights, text scaling | Blocker |
| 3 | Color | Contrast ratios (>=4.5:1 normal, >=3:1 large), token usage | Blocker |
| 4 | Spacing | Consistent spacing from component-tokens, no raw values | Blocker |
| 5 | Interaction | Touch targets, hover/focus states, loading states | Blocker |
| 6 | Accessibility | WCAG 2.2 AA, screen reader labels, reduced motion | Blocker |
| 7 | Final Sign-off | Cross-platform consistency, design token compliance | Blocker |

## Phase 1: Layout

### Criteria
- All screens use SafeArea padding (`react-native-safe-area-context`)
- Touch targets are >= 44px x 44px
- Grid alignment follows 8pt grid system
- Component margins/padding use component-tokens values (no raw numbers)
- No overlapping elements at any screen size

### Blocker Findings
- Raw pixel values for margins/padding
- Touch targets < 44px
- Missing SafeArea on screens with notch/home indicator

## Phase 2: Typography

### Criteria
- All font weights come from component-tokens (e.g., `'700'`, not `600`)
- Font sizes use semantic token scale
- Line heights follow design system scale
- Text scaling respects device font size settings

### Blocker Findings
- Raw font weight values (e.g., `'600'` string instead of `'700'`)
- Hardcoded font sizes not from token scale

## Phase 3: Color

### Criteria
- All colors come from `PRIMITIVE_COLORS` → `SEMANTIC_COLORS` → `COMPONENT_TOKENS`
- No raw hex values in production screens
- Contrast ratios: >= 4.5:1 normal text, >= 3:1 large text (WCAG 2.2 AA)
- Color is not the only means of conveying information
- Dark mode support where applicable

### Blocker Findings
- Raw hex color values (e.g., `'#EA580C'` directly in styles)
- Contrast ratio < 4.5:1 for normal text
- Color-only information without text/icon fallback

## Phase 4: Spacing

### Criteria
- All spacing from `COMPONENT_TOKENS` or consistent 8pt grid
- Component padding/margin use token values
- Consistent gap values across similar components

### Blocker Findings
- Raw spacing values not from tokens
- Inconsistent spacing between similar components

## Phase 5: Interaction

### Criteria
- All buttons have pressed/active states
- Loading states for async operations
- Error states with retry actions
- Empty states for no data
- Haptic feedback where appropriate

### Blocker Findings
- Missing loading states on async actions
- Missing error states with retry
- Missing empty states

## Phase 6: Accessibility (WCAG 2.2 AA)

### Criteria
- Contrast ratios >= 4.5:1 normal text, >= 3:1 large text
- Touch targets >= 44px x 44px
- Accessibility labels on all interactive elements
- Screen reader announcements for dynamic content
- Reduced motion support
- Focus management for keyboard navigation

### Blocker Findings
- Contrast ratio < 4.5:1
- Touch targets < 44px
- Missing accessibility labels
- No reduced motion support

## Phase 7: Final Sign-off

### Criteria
- Cross-platform consistency (iOS/Android)
- All previous phases passed with no Blocker findings
- Design token compliance verified (zero raw hex/spacing/font values)
- Screenshot matches design spec within 2px tolerance

### Blocker Findings
- Any Blocker finding from phases 1-6
- Design token violations in production code

## Severity Levels

- **Blocker**: Must be fixed before merge. Prevents `git merge` to `main`.
- **High**: Should be fixed before merge. Requires explicit override to merge.
- **Medium**: Should be fixed in next sprint. Does not block merge.
- **Low**: Nice to have. Does not block merge.

## Design Review Output

```
Design Review Result:
  Task: <task-id>
  Screen: <screen-name>
  Phases Passed: 7/7
  Blocker Findings: 0
  High Findings: 0
  Medium Findings: <n>
  Low Findings: <n>
  Verdict: PASS | FAIL
```

## Running the Design Review

The design review is run as part of the CI/CD pipeline (`.github/workflows/`).
It can also be run manually:

```bash
# Run design review for a specific task
node .claude/scripts/design-review.mjs --task W4-01 --screen AdminDashboard

# Run full design audit
node .claude/scripts/design-audit.mjs --screen AdminDashboard --wcag AA
```

## Integration with Skill Router

The `ui-ux-pro-max` skill is consulted during generator spawning to ensure
all UI screens comply with the design system before code review.