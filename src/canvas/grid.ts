import { GRID_PADDING, makeCamera, type Alignment } from './camera'
import { niceStep } from './gridStep'
import type { CanvasTheme } from './theme'

/** The world rectangle a scene is guaranteed to show, in metres. */
export type GridState = {
  xMin: number
  xMax: number
  yMin: number
  yMax: number
  /** 1 unit in --line. */
  minorStep: number
  /** 5 units in --line-strong, with a label on every one. */
  majorStep: number
  xUnit: string
  yUnit: string
}

/** Default frame for the projectile stage: 40 m wide, 12 m tall, ground at y = 0. */
export const DEFAULT_GRID: GridState = {
  xMin: 0,
  xMax: 40,
  yMin: 0,
  yMax: 12,
  minorStep: 1,
  majorStep: 5,
  xUnit: 'm',
  yUnit: 'm',
}

/** Frame around the plot; shared with the scene cameras so everything aligns. */
const PADDING = GRID_PADDING

/** Logical size of the drawing surface, in CSS pixels. */
export type Viewport = { width: number; height: number }

function formatTick(value: number): string {
  if (Math.abs(value) < 1e-9) return '0'
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

/**
 * Graph-paper background for every 2D scene.
 *
 * Cells stay square because both axes share one pixels-per-metre scale; the
 * visible world grows to fill leftover space instead of stretching the grid. The
 * camera settings are handed in so the paper and the drawing always agree, even
 * when a scene centres its world instead of pinning it to the edges.
 */
export function drawGrid(
  ctx: CanvasRenderingContext2D,
  state: GridState,
  theme: CanvasTheme,
  viewport: Viewport,
  align: Alignment = {},
): void {
  const { width, height } = viewport
  if (width === 0 || height === 0) return

  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, width, height)

  if (width - PADDING.left - PADDING.right < 24 || height - PADDING.top - PADDING.bottom < 24) return

  const camera = makeCamera(viewport, state, align)
  const { toX, toY, pxPerUnit } = camera
  const plotLeft = camera.left
  const plotTop = camera.top
  const plotWidth = camera.width
  const plotHeight = camera.height

  // The visible world continues past the guaranteed rectangle when the world
  // does not reach the frame, so the paper never stops short of the border.
  const worldMinX = state.xMin - (toX(state.xMin) - plotLeft) / pxPerUnit
  const worldMaxX = state.xMin + (plotLeft + plotWidth - toX(state.xMin)) / pxPerUnit
  const worldMinY = state.yMin - (plotTop + plotHeight - toY(state.yMin)) / pxPerUnit
  const worldMaxY = state.yMin + (toY(state.yMin) - plotTop) / pxPerUnit

  const strokeLines = (step: number, color: string) => {
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = Math.ceil(worldMinX / step) * step; x <= worldMaxX + 1e-9; x += step) {
      const px = Math.round(toX(x)) + 0.5 // half-pixel keeps 1px lines crisp
      ctx.moveTo(px, plotTop)
      ctx.lineTo(px, plotTop + plotHeight)
    }
    for (let y = Math.ceil(worldMinY / step) * step; y <= worldMaxY + 1e-9; y += step) {
      const py = Math.round(toY(y)) + 0.5
      ctx.moveTo(plotLeft, py)
      ctx.lineTo(plotLeft + plotWidth, py)
    }
    ctx.stroke()
  }

  // Minor first so the major lines overwrite them where they coincide.
  strokeLines(state.minorStep, theme.line)
  strokeLines(state.majorStep, theme.lineStrong)

  // Frame the plot so the drawing area reads as a measured sheet, not a card.
  ctx.strokeStyle = theme.lineStrong
  ctx.lineWidth = 1
  ctx.strokeRect(plotLeft + 0.5, plotTop + 0.5, plotWidth - 1, plotHeight - 1)

  ctx.font = `11px ${theme.monoFont}`
  ctx.fillStyle = theme.muted
  ctx.textBaseline = 'middle'

  ctx.textAlign = 'center'
  for (
    let x = Math.ceil(worldMinX / state.majorStep) * state.majorStep;
    x <= worldMaxX + 1e-9;
    x += state.majorStep
  ) {
    const px = toX(x)
    if (px < plotLeft + 12 || px > plotLeft + plotWidth - 12) continue
    ctx.fillText(formatTick(x), px, plotTop + plotHeight + 15)
  }

  ctx.textAlign = 'right'
  for (
    let y = Math.ceil(worldMinY / state.majorStep) * state.majorStep;
    y <= worldMaxY + 1e-9;
    y += state.majorStep
  ) {
    const py = toY(y)
    if (py < plotTop + 10 || py > plotTop + plotHeight - 10) continue
    ctx.fillText(formatTick(y), plotLeft - 8, py)
  }

  // Axis unit labels: "x (m)" bottom right, "y (m)" top left.
  ctx.textAlign = 'right'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(`x (${state.xUnit})`, plotLeft + plotWidth, plotTop + plotHeight + 27)

  ctx.textAlign = 'left'
  ctx.fillText(`y (${state.yUnit})`, 8, plotTop - 5)
}

/**
 * Pick grid steps for the current zoom: major lines about 48 px apart, five
 * minor cells between them. Without this a long trajectory turns the paper into
 * a solid block.
 */
export function adaptiveGrid(pxPerUnit: number): { minorStep: number; majorStep: number } {
  const majorStep = niceStep(pxPerUnit)
  return { minorStep: majorStep / 5, majorStep }
}
