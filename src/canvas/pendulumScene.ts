import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { makeCamera } from './camera'
import { adaptiveGrid, drawGrid } from './grid'
import { dashedLine, drawDot, drawLabelBlock, type LabelBox, type Point } from './primitives'
import type { CanvasTheme } from './theme'

export type PendulumSceneState = {
  /** Rod length in metres. */
  length: number
  /** Current angle from the vertical, radians (positive to the right). */
  theta: number
  /** Release angle, radians — the amplitude of the swing. */
  releaseAngle: number
  /** Recent angles, oldest first, drawn as a fading trail. */
  trail: number[]
  /** Bob mass, only used for the bob size. */
  mass: number
}

const DEG = Math.PI / 180

/**
 * Pendulum frame: graph paper in metres, pivot at the origin, the bob at
 * (L sin θ, -L cos θ), a fading arc trail and the live angle readout.
 */
export function drawPendulumScene(
  ctx: CanvasRenderingContext2D,
  state: PendulumSceneState,
  theme: CanvasTheme,
  viewport: { width: number; height: number },
): void {
  const { length, theta, releaseAngle, trail, mass } = state

  // One world unit is one metre, so the swing keeps its true proportions. The
  // frame is symmetric about the pivot, so the rod hangs from the middle of the
  // sheet at every length and the swing no longer hugs one edge.
  const world = {
    xMin: -length * 1.3,
    xMax: length * 1.3,
    yMin: -length * 1.15,
    yMax: length * 0.3,
  }
  const align = { x: 'center', y: 'center' } as const
  const camera = makeCamera(viewport, world, align)
  const { minorStep, majorStep } = adaptiveGrid(camera.pxPerUnit)
  drawGrid(ctx, { ...world, minorStep, majorStep, xUnit: 'm', yUnit: 'm' }, theme, viewport, align)

  const plot: LabelBox = {
    left: camera.left + 6,
    top: camera.top + 6,
    right: camera.left + camera.width - 6,
    bottom: camera.top + camera.height - 6,
  }

  const pivot = { x: camera.toX(0), y: camera.toY(0) }
  const bobAt = (angle: number): Point => ({
    x: camera.toX(length * Math.sin(angle)),
    y: camera.toY(-length * Math.cos(angle)),
  })
  const radius = length * camera.pxPerUnit

  // The arc the bob is allowed to travel: the release angle each side.
  ctx.save()
  ctx.setLineDash([3, 5])
  ctx.strokeStyle = theme.lineStrong
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.arc(pivot.x, pivot.y, radius, Math.PI / 2 - releaseAngle, Math.PI / 2 + releaseAngle)
  ctx.stroke()
  ctx.restore()

  // Vertical reference (the equilibrium line) and the rod.
  dashedLine(ctx, pivot, { x: pivot.x, y: pivot.y + radius }, theme.line, [4, 6])
  const bob = bobAt(theta)
  ctx.strokeStyle = theme.lineStrong
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(pivot.x, pivot.y)
  ctx.lineTo(bob.x, bob.y)
  ctx.stroke()

  // Fading trail: older positions faint, the newest almost solid.
  const newest = Math.max(trail.length - 1, 1)
  trail.forEach((angle, index) => {
    drawDot(ctx, bobAt(angle), 2, theme.teal, 0.05 + (0.45 * index) / newest)
  })

  // Pivot and bob. The bob grows a little with mass, but never implies a period change.
  drawDot(ctx, pivot, 4, theme.muted)
  const bobRadius = 6 + Math.min(Math.max(mass, 0.1), 10) * 0.5
  drawDot(ctx, bob, bobRadius + 4, theme.amber, 0.16)
  drawDot(ctx, bob, bobRadius, theme.amber)

  drawLabelBlock(
    ctx,
    [`${en.canvas.angle} ${formatNumber(theta / DEG)}°`],
    { x: bob.x + bobRadius + 4, y: bob.y - 8 },
    theme,
    plot,
    { color: theme.text, side: 'right', gap: 8, alignY: 'bottom' },
  )
  drawLabelBlock(ctx, [`L ${formatNumber(length)} m`], { x: pivot.x + 8, y: pivot.y + 10 }, theme, plot, {
    color: theme.muted,
    side: 'right',
    gap: 10,
    alignY: 'top',
  })
}
