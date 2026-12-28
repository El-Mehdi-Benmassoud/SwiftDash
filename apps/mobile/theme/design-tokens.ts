// SwiftDash Design Tokens — Semantic
// Maps semantic color names to primitive color values.
// Source: design-system/swiftdash/MASTER.md

export const SEMANTIC_COLORS = {
  // Backgrounds
  'color-background': '#FFF7ED',
  'color-card': '#FFFFFF',
  'color-muted': '#FDF4F0',

  // Text
  'color-foreground': '#0F172A',
  'color-muted-foreground': '#475569',

  // Borders
  'color-border': '#FCEAE1',

  // Primary / interactive
  'color-primary': '#EA580C',
  'color-primary-hover': '#c2410c',

  // Accent
  'color-accent': '#2563EB',
  'color-on-accent': '#FFFFFF',

  // Destructive / error
  'color-destructive': '#DC2626',
  'color-on-destructive': '#FFFFFF',

  // Focus ring
  'color-ring': '#EA580C',
} as const;

export type SemanticColor = keyof typeof SEMANTIC_COLORS;
export type SemanticColorValue = (typeof SEMANTIC_COLORS)[keyof typeof SEMANTIC_COLORS];

export function getSemanticColor(name: SemanticColor): SemanticColorValue {
  return SEMANTIC_COLORS[name];
}
