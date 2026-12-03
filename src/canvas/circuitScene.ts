import { formatNumber } from '../lib/number'
import { peakCurrent, type CircuitResult } from '../physics/circuits'
import { drawDot, drawLabel, type LabelBox, type Point } from './primitives'
import { drawBattery, drawResistor } from './schematic'
import type { CanvasTheme } from './theme'

export type CircuitSceneState = {
  result: CircuitResult
  /** Seconds of animation, so dots can march along the wires. */
  elapsed: number
}

type Polyline = { points: Point[]; lengths: number[]; total: number }

const DOT_SPACING = 26

/** Breathing room between the schematic and the canvas edges. */
const PAD = 22
/** Left column behind the battery, so the voltage caption never touches the edge. */
const GUTTER = 78

function polyline(points: Point[]): Polyline {
  const lengths: number[] = []
  let total = 0
  for (let i = 1; i < points.length; i += 1) {
    const length = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y)
    lengths.push(length)
    total += length
  }
  return { points, lengths, total }
}

/** Walk the polyline and return the point `distance` pixels along it. */
function pointAt(line: Polyline, distance: number): Point {
  let remaining = ((distance % line.total) + line.total) % line.total
  for (let i = 0; i < line.lengths.length; i += 1) {
    const length = line.lengths[i]
    if (remaining <= length) {
      const from = line.points[i]
      const to = line.points[i + 1]
      const ratio = length === 0 ? 0 : remaining / length
      return { x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio }
    }
    remaining -= length
  }
  return line.points[line.points.length - 1]
}

function strokeWires(ctx: CanvasRenderingContext2D, lines: Polyline[], theme: CanvasTheme): void {
  ctx.strokeStyle = theme.lineStrong
  ctx.lineWidth = 2
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  for (const line of lines) {
    ctx.beginPath()
    line.points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y)
      else ctx.lineTo(point.x, point.y)
    })
    ctx.stroke()
  }
}

/**
 * March dots along a wire at a speed proportional to its current, so a branch
 * visibly carries more current than the one next to it.
 */
function drawCurrent(
  ctx: CanvasRenderingContext2D,
  line: Polyline,
  current: number,
  reference: number,
  elapsed: number,
  color: string,
): void {
  if (!(line.total > 0) || !(current > 0)) return
  const ratio = Math.min(current / Math.max(reference, 1e-6), 1)
  const speed = 14 + 150 * ratio
  const count = Math.max(1, Math.round(line.total / DOT_SPACING))
  const step = line.total / count
  for (let i = 0; i < count; i += 1) {
    const distance = i * step + elapsed * speed
    drawDot(ctx, pointAt(line, distance), 2.6, color, 0.35 + 0.65 * ratio)
  }
}

/**
 * Pick the richest label variant that still fits in `room` pixels: two lines
 * with the per-resistor volts and amps, then one line, then the id and the value
 * on separate lines, and finally the bare id. A schematic that shrinks to a
 * phone cannot clip its own labels this way.
 */
function fitLines(ctx: CanvasRenderingContext2D, room: number, variants: string[][]): string[] {
  const fits = (lines: string[]) =>
    Math.max(...lines.map((line) => ctx.measureText(line).width)) <= room
  return variants.find(fits) ?? variants[variants.length - 1]
}

/** Centred stack of mono lines; the first line carries the name, the rest the detail. */
function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  top: Point,
  theme: CanvasTheme,
): void {
  lines.forEach((line, index) => {
    drawLabel(ctx, line, top.x, top.y + index * 14, theme, {
      color: index === 0 ? theme.text : theme.muted,
      align: 'center',
    })
  })
}

/** Summary line under the schematic: the three headline numbers. */
function drawSummary(
  ctx: CanvasRenderingContext2D,
  result: CircuitResult,
  viewport: { width: number; height: number },
  theme: CanvasTheme,
): void {
  const caption =
    `R_eq ${formatNumber(result.equivalentResistance)} Ω · ` +
    `I ${formatNumber(result.totalCurrent)} A · ` +
    `P ${formatNumber(result.totalPower)} W`
  drawLabel(ctx, caption, viewport.width / 2, viewport.height - 12, theme, {
    color: theme.muted,
    align: 'center',
  })
}

/**
 * Circuit schematic: series and parallel loops in one coordinate space, with
 * every resistor labelled by value and animated dots tracing the current.
 */
export function drawCircuitScene(
  ctx: CanvasRenderingContext2D,
  state: CircuitSceneState,
  theme: CanvasTheme,
  viewport: { width: number; height: number },
): void {
  const { result, elapsed } = state
  const { width, height } = viewport
  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, width, height)

  const count = result.resistors.length
  const batteryX = PAD + GUTTER
  const topY = PAD + 34
  const bottomY = Math.max(height - PAD - 46, topY + 60)
  const rightX = Math.max(width - PAD, batteryX + 120)
  const centerY = (topY + bottomY) / 2
  const reference = peakCurrent(result)
  // Nothing is drawn outside this box; the bottom edge keeps the summary its row.
  const box: LabelBox = { left: 4, top: 4, right: width - 4, bottom: height - 26 }

  // Labels are measured before they are drawn, so the font has to be set first.
  ctx.font = `11px ${theme.monoFont}`

  if (result.mode === 'series') {
    // One loop: battery → top rail through every resistor → down and back.
    const loop = polyline([
      { x: rightX, y: topY },
      { x: batteryX, y: topY },
      { x: batteryX, y: bottomY },
      { x: rightX, y: bottomY },
      { x: rightX, y: topY },
    ])
    strokeWires(ctx, [loop], theme)
    drawCurrent(ctx, loop, result.totalCurrent, reference, elapsed, theme.teal)
    drawBattery(ctx, batteryX, centerY, result.voltage, theme, box)

    // The resistors share the top rail evenly, each centred in its own slot.
    const startX = batteryX + 56
    const endX = Math.max(rightX - 30, startX + 80)
    const slot = (endX - startX) / Math.max(count, 1)
    result.resistors.forEach((resistor, index) => {
      const center = { x: startX + slot * (index + 0.5), y: topY }
      drawResistor(ctx, center, false, theme)
      const id = `R${index + 1}`
      const value = `${formatNumber(resistor.resistance)} Ω`
      const detail = `${formatNumber(resistor.voltage)} V · ${formatNumber(resistor.current)} A`
      const lines = fitLines(ctx, slot, [
        [`${id} ${value}`, detail],
        [`${id} ${value}`],
        [id, value],
        [id],
      ])
      drawLines(ctx, lines, { x: center.x, y: topY + 20 }, theme)
    })
  } else {
    // Battery on the left, two rails, one vertical branch per resistor. The
    // branches are spread evenly between the battery and the right-hand rail.
    const topRail = polyline([
      { x: batteryX, y: topY },
      { x: rightX, y: topY },
    ])
    const bottomRail = polyline([
      { x: rightX, y: bottomY },
      { x: batteryX, y: bottomY },
    ])
    const batteryLead = polyline([
      { x: batteryX, y: topY },
      { x: batteryX, y: bottomY },
    ])

    const startX = batteryX + 70
    const endX = Math.max(rightX - 46, startX + 60)
    const gap = count > 1 ? (endX - startX) / (count - 1) : 0
    const branchX = (index: number) =>
      count > 1 ? startX + gap * index : startX + (endX - startX) / 2
    const branches = result.resistors.map((_, index) =>
      polyline([
        { x: branchX(index), y: topY },
        { x: branchX(index), y: bottomY },
      ]),
    )

    strokeWires(ctx, [topRail, bottomRail, batteryLead, ...branches], theme)
    drawCurrent(ctx, topRail, result.totalCurrent, reference, elapsed, theme.teal)
    drawCurrent(ctx, bottomRail, result.totalCurrent, reference, elapsed, theme.teal)
    drawCurrent(ctx, batteryLead, result.totalCurrent, reference, elapsed, theme.teal)
    result.resistors.forEach((resistor, index) => {
      drawCurrent(ctx, branches[index], resistor.current, reference, elapsed, theme.amber)
    })
    drawBattery(ctx, batteryX, centerY, result.voltage, theme, box)

    // One label slot per branch, under the bottom rail where no wire runs.
    const slot = count > 1 ? gap : endX - startX
    result.resistors.forEach((resistor, index) => {
      drawResistor(ctx, { x: branchX(index), y: centerY }, true, theme)
      const id = `R${index + 1}`
      const value = `${formatNumber(resistor.resistance)} Ω`
      const detail = `${formatNumber(resistor.voltage)} V · ${formatNumber(resistor.current)} A`
      const lines = fitLines(ctx, slot, [
        [`${id} ${value}`, detail],
        [`${id} ${value}`],
        [id, value],
        [id],
      ])
      drawLines(ctx, lines, { x: branchX(index), y: bottomY + 14 }, theme)
    })
  }

  drawSummary(ctx, result, viewport, theme)
}


