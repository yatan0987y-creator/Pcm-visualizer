/**
 * Canvas sizing maths, kept pure so a resize can be tested without a browser.
 *
 * Every number here is defensive: a zero-sized host (a panel that is still
 * hidden, a phone rotated mid-layout) would otherwise produce a 0x0 buffer,
 * and a NaN height would make the whole canvas disappear.
 */

/** A canvas measurement, in CSS pixels plus the device pixel ratio. */
export type StageSize = { width: number; height: number; dpr: number }

/** Never upscale beyond 3x: a bigger buffer costs fill rate and buys nothing. */
export const MAX_DPR = 3

/** Round a measurement into a usable size: at least 1x1, dpr within 1..MAX_DPR. */
export function stageSize(widthPx: number, heightPx: number, dpr: number): StageSize {
  const ratio = Number.isFinite(dpr) ? Math.min(Math.max(dpr, 1), MAX_DPR) : 1
  const width = Number.isFinite(widthPx) ? Math.round(widthPx) : 1
  const height = Number.isFinite(heightPx) ? Math.round(heightPx) : 1
  return { width: Math.max(1, width), height: Math.max(1, height), dpr: ratio }
}

/** Device-pixel size of the backing buffer; assigning it is what clears the canvas. */
export function backingStore(size: StageSize): { width: number; height: number } {
  return {
    width: Math.max(1, Math.round(size.width * size.dpr)),
    height: Math.max(1, Math.round(size.height * size.dpr)),
  }
}

/** True when two measurements describe the same buffer, so no resize is due. */
export function sameStage(a: StageSize, b: StageSize): boolean {
  return a.width === b.width && a.height === b.height && a.dpr === b.dpr
}
