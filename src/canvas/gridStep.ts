/**
 * Grid steps that stay readable at any zoom level.
 *
 * Pick the smallest 1 / 2 / 5 × 10ⁿ step whose lines land at least `targetPx`
 * apart, so labels never collide and minor cells never disappear.
 */
export function niceStep(pxPerUnit: number, targetPx = 48): number {
  if (!(pxPerUnit > 0)) return 1
  const raw = targetPx / pxPerUnit
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const candidates = [1, 2, 5, 10].map((factor) => factor * magnitude)
  return candidates.find((step) => step >= raw) ?? candidates[candidates.length - 1]
}
