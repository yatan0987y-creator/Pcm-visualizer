import type { CanvasTheme } from './theme'

/**
 * Signature shared by every scene renderer.
 * Width and height are CSS pixels; the context is already scaled for DPR.
 */
export type DrawFn = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: CanvasTheme,
) => void
