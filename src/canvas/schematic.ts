/**
 * Standard schematic symbols for the circuit scene. Both take the point the
 * component sits on and draw in the theme they are handed, so they stay as pure
 * as the rest of the canvas layer: no state, no DOM, no physics.
 */
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { drawLabelBlock, type LabelBox, type Point } from './primitives'
import type { CanvasTheme } from './theme'

/** Gap between a component and its label. */
export const LABEL_GAP = 9

/** Length of the zigzag symbol measured along the wire. */
const RESISTOR_LENGTH = 34
/** How far each zigzag peak sits from the wire. */
const RESISTOR_AMPLITUDE = 7
/** Straight lead at each end, so the symbol does not start on a corner. */
const RESISTOR_LEAD = 4
/** Zigzag corners across the body: 0 sits on the wire, +/-1 are the peaks. */
const ZIGZAG = [0, 1, -1, 1, -1, 1, 0]

/**
 * The resistor: the standard zigzag symbol, centred on the wire. A plate in the
 * scene background goes down first, so the straight wire and the current dots
 * riding it are hidden under the symbol instead of showing through it.
 */
export function drawResistor(
  ctx: CanvasRenderingContext2D,
  center: Point,
  vertical: boolean,
  theme: CanvasTheme,
): void {
  // Work in local axes: `t` runs along the wire, `o` across it.
  const at = (t: number, o: number): Point =>
    vertical ? { x: center.x + o, y: center.y + t } : { x: center.x + t, y: center.y + o }
  const half = RESISTOR_LENGTH / 2
  const body = half - RESISTOR_LEAD
  const maskDepth = 2 * RESISTOR_AMPLITUDE + 4

  ctx.save()
  ctx.fillStyle = theme.bg
  if (vertical) {
    ctx.fillRect(center.x - maskDepth / 2, center.y - half, maskDepth, RESISTOR_LENGTH)
  } else {
    ctx.fillRect(center.x - half, center.y - maskDepth / 2, RESISTOR_LENGTH, maskDepth)
  }

  ctx.strokeStyle = theme.amber
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.beginPath()
  const start = at(-half, 0)
  ctx.moveTo(start.x, start.y)
  ZIGZAG.forEach((side, index) => {
    const t = -body + (2 * body * index) / (ZIGZAG.length - 1)
    const corner = at(t, side * RESISTOR_AMPLITUDE)
    ctx.lineTo(corner.x, corner.y)
  })
  const end = at(half, 0)
  ctx.lineTo(end.x, end.y)
  ctx.stroke()
  ctx.restore()
}

/**
 * The battery: a long plate (positive) above a short plate, with the voltage and
 * the word sitting in the reserved gutter to the left so no label ever lands on
 * a wire or a moving current dot.
 */
export function drawBattery(
  ctx: CanvasRenderingContext2D,
  x: number,
  centerY: number,
  voltage: number,
  theme: CanvasTheme,
  box: LabelBox,
): void {
  ctx.save()
  ctx.fillStyle = theme.bg
  ctx.fillRect(x - 14, centerY - 18, 28, 36)
  ctx.strokeStyle = theme.text
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 11, centerY - 6)
  ctx.lineTo(x + 11, centerY - 6)
  ctx.moveTo(x - 5, centerY + 6)
  ctx.lineTo(x + 5, centerY + 6)
  ctx.stroke()
  ctx.restore()

  drawLabelBlock(
    ctx,
    [`${formatNumber(voltage)} V`],
    { x: x - LABEL_GAP, y: centerY - 8 },
    theme,
    box,
    { color: theme.text, side: 'left', gap: LABEL_GAP, plate: false },
  )
  drawLabelBlock(
    ctx,
    [en.modules.circuits.schematic.battery],
    { x: x - LABEL_GAP, y: centerY + 8 },
    theme,
    box,
    { color: theme.muted, side: 'left', gap: LABEL_GAP, plate: false },
  )
}
