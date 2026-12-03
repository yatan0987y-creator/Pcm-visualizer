/**
 * Small canvas helpers shared by the scenes. Everything here is pure drawing:
 * no state, no DOM reads, only the context and the theme it is handed.
 */
import type { CanvasTheme } from './theme'

export type Point = { x: number; y: number }

/** Filled arrow with a head, used for velocity vectors. */
export function drawArrow(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  lineWidth = 1.5,
): void {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  if (length < 1) return

  const head = Math.min(10, Math.max(5, length * 0.35))
  const angle = Math.atan2(dy, dx)

  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = lineWidth
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(to.x, to.y)
  ctx.lineTo(to.x - head * Math.cos(angle - Math.PI / 7), to.y - head * Math.sin(angle - Math.PI / 7))
  ctx.lineTo(to.x - head * Math.cos(angle + Math.PI / 7), to.y - head * Math.sin(angle + Math.PI / 7))
  ctx.closePath()
  ctx.fill()
}

/** Stroke a list of screen points as one path. */
export function strokePath(ctx: CanvasRenderingContext2D, points: Point[]): void {
  if (points.length < 2) return
  ctx.beginPath()
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y)
    else ctx.lineTo(point.x, point.y)
  })
  ctx.stroke()
}

/** Dashed straight line, e.g. from the apex down to the ground. */
export function dashedLine(
  ctx: CanvasRenderingContext2D,
  from: Point,
  to: Point,
  color: string,
  dash: number[] = [4, 4],
): void {
  ctx.save()
  ctx.setLineDash(dash)
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(to.x, to.y)
  ctx.stroke()
  ctx.restore()
}

export type LabelAlign = 'left' | 'center' | 'right'

/** Mono label in the theme's text colour, with an optional dark backing plate. */
export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  theme: CanvasTheme,
  options: { color?: string; align?: LabelAlign; plate?: boolean; font?: string } = {},
): void {
  const { color = theme.muted, align = 'left', plate = false, font } = options
  ctx.font = font ?? `11px ${theme.monoFont}`
  ctx.textAlign = align
  ctx.textBaseline = 'middle'

  if (plate) {
    const width = ctx.measureText(text).width
    const paddingX = 4
    const height = 14
    const left = align === 'left' ? x : align === 'center' ? x - width / 2 : x - width
    ctx.globalAlpha = 0.82
    ctx.fillStyle = theme.bg
    ctx.fillRect(left - paddingX, y - height / 2, width + paddingX * 2, height)
    ctx.globalAlpha = 1
  }

  ctx.fillStyle = color
  ctx.fillText(text, x, y)
}

/** Rectangle, in screen pixels, that a label is not allowed to leave. */
export type LabelBox = { left: number; top: number; right: number; bottom: number }

export type LabelBlockOptions = {
  color?: string
  /** Preferred side of the anchor; the block flips when it will not fit. */
  side?: 'right' | 'left'
  /** Distance from the anchor to the block, in pixels. */
  gap?: number
  /** Where the anchor sits on the block's height. */
  alignY?: 'top' | 'middle' | 'bottom'
  lineHeight?: number
  font?: string
  plate?: boolean
}

/**
 * A small stack of mono lines hanging off a point, kept inside the plot.
 *
 * Scene readouts sit next to something that moves, so they have to dodge the
 * frame: the block flips to the other side of the anchor when the preferred
 * side would run past the edge, then clamps, so no label is ever cut off at the
 * canvas border or dropped on top of the axis ticks.
 */
export function drawLabelBlock(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  anchor: Point,
  theme: CanvasTheme,
  box: LabelBox,
  options: LabelBlockOptions = {},
): void {
  if (lines.length === 0) return

  const {
    color = theme.text,
    side = 'right',
    gap = 12,
    alignY = 'middle',
    lineHeight = 14,
    font,
    plate = true,
  } = options

  ctx.save()
  ctx.font = font ?? `11px ${theme.monoFont}`

  const padX = 4
  const padY = 3
  const width = Math.max(...lines.map((line) => ctx.measureText(line).width))
  const height = lines.length * lineHeight + padY * 2

  // Horizontal: prefer the requested side, flip when that side has no room.
  const fitsRight = anchor.x + gap + width <= box.right
  const fitsLeft = anchor.x - gap - width >= box.left
  let left =
    side === 'right'
      ? fitsRight || !fitsLeft
        ? anchor.x + gap
        : anchor.x - gap - width
      : fitsLeft || !fitsRight
        ? anchor.x - gap - width
        : anchor.x + gap
  left = Math.min(Math.max(left, box.left), Math.max(box.right - width, box.left))

  // Vertical: same idea, so a readout near the top flips below its point.
  let top =
    alignY === 'top' ? anchor.y : alignY === 'bottom' ? anchor.y - height : anchor.y - height / 2
  if (alignY === 'top' && top + height > box.bottom) top = anchor.y - height
  if (alignY === 'bottom' && top < box.top) top = anchor.y
  top = Math.min(Math.max(top, box.top), Math.max(box.bottom - height, box.top))

  if (plate) {
    ctx.globalAlpha = 0.82
    ctx.fillStyle = theme.bg
    ctx.fillRect(left - padX, top, width + padX * 2, height)
    ctx.globalAlpha = 1
  }

  ctx.fillStyle = color
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  lines.forEach((line, index) => {
    ctx.fillText(line, left, top + padY + lineHeight * (index + 0.5))
  })
  ctx.restore()
}

/** Filled disc, used for the projectile, the bob and trail markers. */
export function drawDot(
  ctx: CanvasRenderingContext2D,
  point: Point,
  radius: number,
  color: string,
  alpha = 1,
): void {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
