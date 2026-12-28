// SwiftDash Design Tokens — Component Level
// Component-level design tokens derived from semantic colors.
// Source: design-system/swiftdash/MASTER.md

export const COMPONENT_TOKENS = {
  // Button tokens
  'button-primary-background': '#EA580C',
  'button-primary-on': '#000000',
  'button-primary-hover': '#c2410c',

  'button-secondary-background': 'transparent',
  'button-secondary-border': '#EA580C',
  'button-secondary-on': '#EA580C',

  // Card tokens
  'card-background': '#FFFFFF',
  'card-foreground': '#0F172A',

  // Input tokens
  'input-background': '#FFFFFF',
  'input-border': '#FCEAE1',
  'input-focus-ring': '#EA580C',

  // Badge tokens
  'badge-primary-background': '#EA580C',
  'badge-primary-on': '#000000',
  'badge-muted-background': '#FDF4F0',
  'badge-muted-foreground': '#475569',

  // Destructive
  'badge-destructive-background': '#DC2626',
  'badge-destructive-on': '#FFFFFF',
} as const;

export type ComponentToken = keyof typeof COMPONENT_TOKENS;
export type ComponentTokenValue = (typeof COMPONENT_TOKENS)[keyof typeof COMPONENT_TOKENS];

export function getComponentToken(name: ComponentToken): ComponentTokenValue {
  return COMPONENT_TOKENS[name];
}
