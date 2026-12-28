// SwiftDash Design Tokens — Primitives
// Source: design-system/swiftdash/MASTER.md
//
// Do not edit colors inline in components. Use these primitives only.

export const PRIMITIVE_COLORS = {
  // Primary brand
  'color-primary': '#EA580C', // orange-600
  'color-on-primary': '#000000',
  'color-secondary': '#F97316', // orange-500
  'color-on-secondary': '#000000',
  'color-accent': '#2563EB', // blue-600
  'color-on-accent': '#FFFFFF',

  // Surfaces
  'color-background': '#FFF7ED', // orange-50
  'color-card': '#FFFFFF',
  'color-muted': '#FDF4F0', // orange-100

  // Text
  'color-foreground': '#0F172A', // slate-900
  'color-muted-foreground': '#475569', // slate-600

  // Borders / outlines
  'color-border': '#FCEAE1', // orange-100-ish

  // Destructive
  'color-destructive': '#DC2626', // red-600
  'color-on-destructive': '#FFFFFF',

  // Focus ring
  'color-ring': '#EA580C', // orange-600
} as const;

export type PrimitiveColor = keyof typeof PRIMITIVE_COLORS;
export type PrimitiveColorValue = (typeof PRIMITIVE_COLORS)[keyof typeof PRIMITIVE_COLORS];

export function getColor(name: PrimitiveColor): PrimitiveColorValue {
  return PRIMITIVE_COLORS[name];
}
