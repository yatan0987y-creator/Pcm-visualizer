import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import {
  distanceFallen,
  heightAt,
  speedAt,
  type FreeFallInputs,
  type FreeFallResult,
} from '../physics/freefall'
import { niceStep } from './gridStep'
import { drawMiniGraph, type GraphRect } from './miniGraph'
import { dashedLine, drawDot, drawLabel } from './primitives'
import type { CanvasTheme } from './theme'

export type FreeFallSceneState = {
  inputs: FreeFallInputs
  result: FreeFallResult
  /** Seconds since release. */
  time: number
}

const SAMPLES = 60
const TRAIL_MARKS = 10

function buildSamples(
  values: (time: number) => number,
  timeToGround: number,
  maxValue: number,
): { x: number; y: number }[] {
  const samples: { x: number; y: number }[] = []
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = (i / SAMPLES) * timeToGround
    samples.push({ x: t, y: Math.min(values(t), maxValue) })
  }
  return samples
}

/** Tall height scale on the left, object with its equal-time trail. */
function drawFallColumn(
  ctx: CanvasRenderingContext2D,
  rect: GraphRect,
  state: FreeFallSceneState,
  theme: CanvasTheme,
): void {
  const { inputs, result, time } = state
  const left = rect.x + 46
  const top = rect.y + 22
  const width = Math.max(rect.width - 60, 20)
  const height = Math.max(rect.height - 46, 20)

  const worldHeight = Math.max(inputs.height * 1.06, 1)
  const toY = (metres: number) => top + height * (1 - metres / worldHeight)
  const step = niceStep(height / worldHeight, 44)

  ctx.font = `11px ${theme.monoFont}`
  ctx.textBaseline = 'middle'
  for (let m = 0; m <= worldHeight + 1e-9; m += step) {
    const py = Math.round(toY(m)) + 0.5
    ctx.strokeStyle = m === 0 ? theme.lineStrong : theme.line
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(left, py)
    ctx.lineTo(left + width, py)
    ctx.stroke()
    ctx.fillStyle = theme.muted
    ctx.textAlign = 'right'
    ctx.fillText(`${Math.round(m)}`, left - 8, py)
  }

  ctx.fillStyle = theme.muted
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillText(`h (${en.units.metre})`, 8, top - 6)

  const centerX = left + width / 2

  // Start marker and the release height.
  dashedLine(ctx, { x: left, y: toY(inputs.height) }, { x: left + width, y: toY(inputs.height) }, theme.lineStrong, [
    3, 5,
  ])

  // Trail: positions at equal time intervals, so the spacing visibly grows.
  for (let i = 0; i <= TRAIL_MARKS; i += 1) {
    const markTime = (i / TRAIL_MARKS) * result.timeToGround
    if (markTime > time) break
    const markY = Math.max(inputs.height - distanceFallen(markTime, inputs), 0)
    drawDot(ctx, { x: centerX, y: toY(markY) }, 2.5, theme.teal, 0.2 + (0.55 * i) / TRAIL_MARKS)
  }

  const currentHeight = heightAt(time, inputs)
  const objectY = toY(currentHeight)
  drawDot(ctx, { x: centerX, y: objectY }, 10, theme.amber, 0.16)
  drawDot(ctx, { x: centerX, y: objectY }, 6, theme.amber)

  // The free-fall readout uses the lowercase h: it is the height at this
  // instant, while H in the projectile module is the apex of the whole flight.
  drawLabel(ctx, `${en.canvas.heightNow} ${formatNumber(currentHeight)} m`, centerX + 14, objectY - 10, theme, {
    color: theme.text,
    plate: true,
  })
  drawLabel(
    ctx,
    `${en.canvas.speed} ${formatNumber(speedAt(time, inputs))} m/s`,
    centerX + 14,
    objectY + 10,
    theme,
    { color: theme.teal, plate: true },
  )
}

/**
 * Free Fall frame: the fall on a height scale plus height–time and speed–time
 * graphs, both with a marker that follows the animation.
 */
export function drawFreeFallScene(
  ctx: CanvasRenderingContext2D,
  state: FreeFallSceneState,
  theme: CanvasTheme,
  viewport: { width: number; height: number },
): void {
  const { inputs, result, time } = state
  ctx.fillStyle = theme.bg
  ctx.fillRect(0, 0, viewport.width, viewport.height)

  const gap = 18
  const columnWidth = Math.min(Math.max(viewport.width * 0.42, 150), Math.max(viewport.width - 130, 150))
  drawFallColumn(ctx, { x: 0, y: 0, width: columnWidth, height: viewport.height }, state, theme)

  const graphX = columnWidth + gap
  const graphWidth = Math.max(viewport.width - graphX, 80)
  const graphHeight = (viewport.height - gap) / 2

  const heightSamples = buildSamples((t) => heightAt(t, inputs), result.timeToGround, inputs.height)
  drawMiniGraph(
    ctx,
    { x: graphX, y: 0, width: graphWidth, height: graphHeight },
    {
      title: `${en.modules['free-fall'].graphs.height} (${en.units.metre})`,
      axisLabel: `t (${en.units.second})`,
      xMax: result.timeToGround,
      yMax: inputs.height,
      samples: heightSamples,
      marker: { x: time, y: heightAt(time, inputs) },
      color: theme.teal,
    },
    theme,
  )

  const speedSamples = buildSamples((t) => speedAt(t, inputs), result.timeToGround, result.impactSpeed)
  drawMiniGraph(
    ctx,
    { x: graphX, y: graphHeight + gap, width: graphWidth, height: graphHeight },
    {
      title: `${en.modules['free-fall'].graphs.speed} (${en.units.metrePerSecond})`,
      axisLabel: `t (${en.units.second})`,
      xMax: result.timeToGround,
      yMax: result.impactSpeed,
      samples: speedSamples,
      marker: { x: time, y: speedAt(time, inputs) },
      color: theme.amber,
    },
    theme,
  )
}
