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
  /** Compare mode (PRD 5.2, P1): a second object under another gravity. */
  compare?: { inputs: FreeFallInputs; result: FreeFallResult } | null
}

const SAMPLES = 60
const TRAIL_MARKS = 10
/** Half the gap between the two lanes in compare mode, in pixels. */
const LANE_OFFSET = 16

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
  const { inputs, result, time, compare } = state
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

  // One lane per object. Compare mode puts the two objects on the same height
  // scale, side by side, so the gap between them is the whole lesson.
  const lanes = compare
    ? [
        { inputs, result, time, x: centerX - LANE_OFFSET, color: theme.amber },
        { inputs: compare.inputs, result: compare.result, time, x: centerX + LANE_OFFSET, color: theme.teal },
      ]
    : [{ inputs, result, time, x: centerX, color: theme.amber }]

  for (const lane of lanes) {
    // The object stops at its own ground, whenever that comes.
    const laneTime = Math.min(lane.time, lane.result.timeToGround)
    const away = lane.x <= centerX ? -1 : 1

    // Trail: positions at equal time intervals, so the spacing visibly grows.
    for (let i = 0; i <= TRAIL_MARKS; i += 1) {
      const markTime = (i / TRAIL_MARKS) * lane.result.timeToGround
      if (markTime > laneTime) break
      const markY = Math.max(lane.inputs.height - distanceFallen(markTime, lane.inputs), 0)
      drawDot(ctx, { x: lane.x, y: toY(markY) }, 2.5, lane.color, 0.2 + (0.55 * i) / TRAIL_MARKS)
    }

    const laneHeight = heightAt(laneTime, lane.inputs)
    const laneY = toY(laneHeight)
    drawDot(ctx, { x: lane.x, y: laneY }, 10, lane.color, 0.16)
    drawDot(ctx, { x: lane.x, y: laneY }, 6, lane.color)

    // The readout uses the lowercase h: it is the height at this instant, while
    // H in the projectile module is the apex of the whole flight.
    drawLabel(
      ctx,
      `${en.canvas.heightNow} ${formatNumber(laneHeight)} m`,
      lane.x + away * 14,
      laneY - 10,
      theme,
      { color: theme.text, plate: true, align: away < 0 ? 'right' : 'left' },
    )
    drawLabel(
      ctx,
      `${en.canvas.speed} ${formatNumber(speedAt(laneTime, lane.inputs))} m/s`,
      lane.x + away * 14,
      laneY + 10,
      theme,
      { color: lane.color, plate: true, align: away < 0 ? 'right' : 'left' },
    )

    // In compare mode the lane also has to say which gravity it is falling under.
    if (compare) {
      drawLabel(
        ctx,
        `${formatNumber(lane.inputs.gravity, 2)} ${en.units.metrePerSecondSquared}`,
        lane.x + away * 14,
        laneY + 26,
        theme,
        { color: theme.muted, plate: true, align: away < 0 ? 'right' : 'left' },
      )
    }
  }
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
