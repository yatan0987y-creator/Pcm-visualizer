import { formatNumber } from '../lib/number'
import { drawDot, strokePath, type Point } from './primitives'
import type { CanvasTheme } from './theme'

export type GraphRect = { x: number; y: number; width: number; height: number }

export type MiniGraphState = {
  /** Title with its unit, e.g. "Height above ground (m)". */
  title: string
  /** Bottom axis label, e.g. "t (s)". */
  axisLabel: string
  xMax: number
  yMax: number
  /** Curve samples in world units: x = seconds, y = value. */
  samples: { x: number; y: number }[]
  /** Where the animation currently is. */
  marker: { x: number; y: number }
  color: string
}

/**
 * A small "value vs time" graph with a moving marker. Used twice per frame by
 * Free Fall to show position and velocity side by side.
 */
export function drawMiniGraph(
  ctx: CanvasRenderingContext2D,
  rect: GraphRect,
  state: MiniGraphState,
  theme: CanvasTheme,
): void {
  const titleHeight = 20
  const left = rect.x + 42
  const top = rect.y + titleHeight
  const width = Math.max(rect.width - 54, 10)
  const height = Math.max(rect.height - titleHeight - 28, 10)

  ctx.font = `11px ${theme.uiFont}`
  ctx.fillStyle = theme.muted
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(state.title, rect.x, rect.y + 12)

  ctx.strokeStyle = theme.line
  ctx.lineWidth = 1
  ctx.strokeRect(left + 0.5, top + 0.5, width - 1, height - 1)

  const xSpan = Math.max(state.xMax, 1e-6)
  const ySpan = Math.max(state.yMax, 1e-6)
  const toX = (x: number) => left + (x / xSpan) * width
  const toY = (y: number) => top + height - (y / ySpan) * height

  // Three horizontal guides: 0, half and full scale.
  ctx.font = `10px ${theme.monoFont}`
  ctx.fillStyle = theme.muted
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (const value of [0, ySpan / 2, ySpan]) {
    const py = Math.round(toY(value)) + 0.5
    ctx.save()
    ctx.setLineDash([2, 4])
    ctx.strokeStyle = theme.line
    ctx.beginPath()
    ctx.moveTo(left, py)
    ctx.lineTo(left + width, py)
    ctx.stroke()
    ctx.restore()
    ctx.fillText(formatNumber(value, value === 0 ? 0 : 1), left - 6, py)
  }

  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'
  ctx.fillText('0', left, top + height + 14)
  ctx.textAlign = 'right'
  ctx.fillText(`${formatNumber(xSpan)} s`, left + width, top + height + 14)

  ctx.textAlign = 'right'
  ctx.fillStyle = theme.muted
  ctx.font = `10px ${theme.uiFont}`
  ctx.fillText(state.axisLabel, left + width, top + height + 26)

  const points: Point[] = state.samples.map((sample) => ({ x: toX(sample.x), y: toY(sample.y) }))
  ctx.strokeStyle = state.color
  ctx.lineWidth = 1.75
  strokePath(ctx, points)

  const marker = { x: toX(state.marker.x), y: toY(state.marker.y) }
  ctx.save()
  ctx.setLineDash([2, 3])
  ctx.strokeStyle = theme.muted
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(left, marker.y)
  ctx.lineTo(marker.x, marker.y)
  ctx.moveTo(marker.x, top + height)
  ctx.lineTo(marker.x, marker.y)
  ctx.stroke()
  ctx.restore()

  drawDot(ctx, marker, 3.5, state.color)
}
