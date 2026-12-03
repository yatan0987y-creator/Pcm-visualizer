/**
 * Number helpers shared by every module.
 *
 * Two hard product rules live here:
 *  - inputs are clamped to their slider range (never NaN / Infinity), and
 *  - displayed numbers carry exactly two decimals, so the UI never shows
 *    "NaN" or "Infinity" no matter what the physics returns.
 */

/** Placeholder for a value that cannot be displayed. */
export const NO_VALUE = '—'

/** Clamp to [min, max]; a non-finite input falls back to `min`. */
export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min
  return Math.min(Math.max(value, min), max)
}

/** Round to a fixed number of decimals (display only, no physics). */
export function roundTo(value: number, decimals = 2): number {
  if (!Number.isFinite(value)) return value
  const factor = 10 ** decimals
  // Nudge by Number.EPSILON so 1.005 rounds up instead of down.
  return Math.round((value + Math.sign(value) * Number.EPSILON) * factor) / factor
}

/** Fixed-decimal string; returns NO_VALUE for NaN or Infinity. */
export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return NO_VALUE
  return value.toFixed(decimals)
}

/** "40.82 m" — every number in the UI appears with its unit. */
export function formatWithUnit(value: number, unit: string, decimals = 2): string {
  return `${formatNumber(value, decimals)} ${unit}`
}
