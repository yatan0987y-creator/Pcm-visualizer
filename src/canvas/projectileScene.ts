import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import {
  positionAt,
  velocityAt,
  type ProjectileInputs,
  type ProjectileResult,
} from '../physics/projectile'
import { makeCamera } from './camera'
import { adaptiveGrid, drawGrid } from './grid'
import {
  dashedLine,
  drawArrow,
  drawDot,
  drawLabelBlock,
  strokePath,
  type LabelBox,
  type Point,
} from './primitives'
import type { CanvasTheme } from './theme'

/** A saved flight kept on the canvas for comparison. */
export type PinnedRun = {
  id: string
  label: string
  inputs: ProjectileInputs
  result: ProjectileResult
}

export type ProjectileSceneState = {
  inputs: ProjectileInputs
  result: ProjectileResult
  /** Seconds into the current flight. */
  time: number
  pins: PinnedRun[]
  showVectors: boolean
  /** Challenge target on the ground; null keeps the sandbox clean. */
  target?: { distance: number; radius: number } | null
}

const SAMPLES = 96
/** Pixels of arrow per m/s of velocity. */
const VECTOR_PX_PER_UNIT = 2.4

function flownPath(
  inputs: ProjectileInputs,
  time: number,
  toScreen: (x: number, y: number) => Point,
): Point[] {
  const points: Point[] = []
  const steps = 48
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * time
    const position = positionAt(t, inputs)
    points.push(toScreen(position.x, position.y))
  }
  return points
}

/**
 * Draw the whole flight: graph paper, pinned runs, the aimed (dotted) path, the
 * part already flown, apex and landing markers, the projectile with its velocity
 * vectors and a live t / x / y readout.
 */
export function drawProjectileScene(
  ctx: CanvasRenderingContext2D,
  state: ProjectileSceneState,
  theme: CanvasTheme,
  viewport: { width: number; height: number },
): void {
  const { inputs, result, time, pins, showVectors, target } = state

  // The world follows the flight, so the arc always fills the sheet, and in
  // challenge mode it stretches to keep the target on screen even when the shot
  // falls short. Eight per cent of extra room past the landing point and above
  // the apex keeps the markers, vectors and labels off the canvas edge.
  const world = {
    xMin: 0,
    xMax: Math.max(result.range, target ? target.distance + target.radius : 8) * 1.08,
    yMin: 0,
    yMax: Math.max(result.maxHeight, 4) * 1.08,
  }
  const camera = makeCamera(viewport, world)
  const { minorStep, majorStep } = adaptiveGrid(camera.pxPerUnit)
  drawGrid(ctx, { ...world, minorStep, majorStep, xUnit: 'm', yUnit: 'm' }, theme, viewport)

  // Every readout stays inside the plot, clear of the tick labels on the axes.
  const plot: LabelBox = {
    left: camera.left + 6,
    top: camera.top + 6,
    right: camera.left + camera.width - 6,
    bottom: camera.top + camera.height - 6,
  }

  const toScreen = (x: number, y: number): Point => ({
    x: camera.toX(x),
    y: camera.toY(Math.max(y, 0)),
  })

  const pathFor = (runInputs: ProjectileInputs, runResult: ProjectileResult): Point[] => {
    const points: Point[] = []
    for (let i = 0; i <= SAMPLES; i += 1) {
      const t = (i / SAMPLES) * runResult.timeOfFlight
      const position = positionAt(t, runInputs)
      points.push(toScreen(position.x, position.y))
    }
    return points
  }

  // The challenge target sits on the ground under everything else: a bar one
  // ring wide, drawn at the honest scale, plus a tick and its distance.
  if (target) {
    const centre = toScreen(target.distance, 0)
    const left = toScreen(target.distance - target.radius, 0)
    const right = toScreen(target.distance + target.radius, 0)

    ctx.save()
    ctx.strokeStyle = theme.teal
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(left.x, left.y)
    ctx.lineTo(right.x, right.y)
    ctx.stroke()
    ctx.restore()

    dashedLine(ctx, centre, { x: centre.x, y: centre.y - 26 }, theme.teal, [3, 4])
    drawLabelBlock(
      ctx,
      [`${en.modules.projectile.challenge.target} ${formatNumber(target.distance, 1)} m`],
      { x: centre.x + 6, y: centre.y - 30 },
      theme,
      plot,
      { color: theme.teal, side: 'right', gap: 6, alignY: 'bottom' },
    )
  }

  // 1. Pinned runs: muted and dashed, so they stay behind the live flight.
  for (const pin of pins) {
    const points = pathFor(pin.inputs, pin.result)
    ctx.save()
    ctx.setLineDash([3, 5])
    ctx.strokeStyle = theme.muted
    ctx.lineWidth = 1.5
    ctx.globalAlpha = 0.9
    strokePath(ctx, points)
    ctx.restore()

    const landing = points[points.length - 1]
    drawLabelBlock(ctx, [pin.label], { x: landing.x - 6, y: landing.y - 14 }, theme, plot, {
      color: theme.muted,
      side: 'left',
      gap: 6,
      alignY: 'bottom',
    })
  }

  // 2. The aimed path, dotted, drawn up front.
  ctx.save()
  ctx.setLineDash([2, 4])
  ctx.strokeStyle = theme.amber
  ctx.lineWidth = 1.5
  ctx.globalAlpha = 0.5
  strokePath(ctx, pathFor(inputs, result))
  ctx.restore()

  // 3. The part already flown: solid amber.
  ctx.strokeStyle = theme.amber
  ctx.lineWidth = 2
  strokePath(ctx, flownPath(inputs, time, toScreen))

  // 4. Apex marker with its height, landing marker with its range.
  const apexX = result.vy0 > 0 ? result.vx * (result.vy0 / inputs.gravity) : 0
  const apex = toScreen(apexX, result.maxHeight)
  dashedLine(ctx, apex, toScreen(apexX, 0), theme.lineStrong)
  drawDot(ctx, apex, 3, theme.amber, 0.9)
  drawLabelBlock(
    ctx,
    [`${en.canvas.height} ${formatNumber(result.maxHeight)} m`],
    { x: apex.x, y: apex.y - 10 },
    theme,
    plot,
    { color: theme.amber, side: 'right', gap: 8, alignY: 'bottom' },
  )

  const landingPoint = toScreen(result.range, 0)
  drawDot(ctx, landingPoint, 4, theme.coral)
  // Above the ground line, so it never lands on the x-axis tick labels.
  drawLabelBlock(
    ctx,
    [`${en.canvas.range} ${formatNumber(result.range)} m`],
    { x: landingPoint.x - 6, y: landingPoint.y - 12 },
    theme,
    plot,
    { color: theme.coral, side: 'left', gap: 6, alignY: 'bottom' },
  )

  // 5. Launch marker, so a non-zero start height is visible.
  drawDot(ctx, toScreen(0, inputs.height), 3.5, theme.teal)

  // 6. Projectile, velocity vectors, live readout.
  const position = positionAt(time, inputs)
  const here = toScreen(position.x, position.y)
  drawDot(ctx, here, 9, theme.amber, 0.18)
  drawDot(ctx, here, 5, theme.amber)

  if (showVectors) {
    const velocity = velocityAt(time, inputs)
    drawArrow(ctx, here, { x: here.x + velocity.vx * VECTOR_PX_PER_UNIT, y: here.y }, theme.teal, 2)
    drawArrow(ctx, here, { x: here.x, y: here.y - velocity.vy * VECTOR_PX_PER_UNIT }, theme.coral, 2)
  }

  const lines = [
    `${en.canvas.time} ${formatNumber(time)} s`,
    `${en.canvas.x} ${formatNumber(position.x)} m`,
    `${en.canvas.y} ${formatNumber(position.y)} m`,
  ]
  drawLabelBlock(ctx, lines, { x: here.x + 12, y: here.y + 16 }, theme, plot, {
    color: theme.text,
    side: 'right',
    gap: 12,
    alignY: 'top',
  })
}
