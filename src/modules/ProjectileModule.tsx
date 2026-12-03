import { useCallback, useEffect, useMemo, useState } from 'react'
import { drawProjectileScene, type PinnedRun } from '../canvas/projectileScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import type { DrawFn } from '../canvas/types'
import { Playback } from '../components/ui/Playback'
import { ResultsList } from '../components/ui/ResultsList'
import { ShareLink } from '../components/ui/ShareLink'
import { Slider } from '../components/ui/Slider'
import { SolutionSteps, type SolutionStep } from '../components/ui/SolutionSteps'
import { Toggle } from '../components/ui/Toggle'
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { linkFor, numberFrom, valuesFromHash } from '../lib/moduleLink'
import { useLinkSync } from '../lib/useLinkSync'
import { DEFAULT_GRAVITY, GRAVITY_RANGE, GRAVITY_STEP, PROJECTILE_RANGES } from '../physics/constants'
import { clampProjectileInputs, solveProjectile, type ProjectileInputs } from '../physics/projectile'
import { ModuleLayout } from './ModuleLayout'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'
import { MAX_PINS, PinPanel } from './projectile/PinPanel'

const copy = en.modules.projectile
const spec = findSpec('projectile')

const INITIAL_INPUTS: ProjectileInputs = {
  speed: PROJECTILE_RANGES.speed.initial,
  angleDeg: PROJECTILE_RANGES.angle.initial,
  height: PROJECTILE_RANGES.height.initial,
  gravity: DEFAULT_GRAVITY,
}

/**
 * A shared link restores the sliders; anything missing or out of range falls
 * back to the defaults and is clamped, so a hand-edited hash cannot break the
 * module (PRD 6).
 */
function inputsFromHash(): ProjectileInputs {
  const values = valuesFromHash(typeof window === 'undefined' ? '' : window.location.hash)
  return clampProjectileInputs({
    speed: numberFrom(values, 'speed', INITIAL_INPUTS.speed),
    angleDeg: numberFrom(values, 'angle', INITIAL_INPUTS.angleDeg),
    height: numberFrom(values, 'height', INITIAL_INPUTS.height),
    gravity: numberFrom(values, 'g', INITIAL_INPUTS.gravity),
  })
}

/** Module 01 — projectile flight with velocity vectors and pinned comparisons. */
export function ProjectileModule() {
  const [inputs, setInputs] = useState<ProjectileInputs>(inputsFromHash)
  const result = useMemo(() => solveProjectile(inputs), [inputs])
  const [time, setTime] = useState(() => result.timeOfFlight)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showVectors, setShowVectors] = useState(true)
  const [pins, setPins] = useState<PinnedRun[]>([])

  // The address bar always carries this exact setup, so "Copy link" needs no work.
  const linkValues = {
    speed: inputs.speed,
    angle: inputs.angleDeg,
    height: inputs.height,
    g: inputs.gravity,
  }
  useLinkSync('projectile', linkValues)

  /** Any input change rewinds to the complete arc so the new flight reads at once. */
  const update = (patch: Partial<ProjectileInputs>) => {
    const next = { ...inputs, ...patch }
    setInputs(next)
    setTime(solveProjectile(next).timeOfFlight)
    setPlaying(false)
  }

  // Nothing auto-plays: the arc is already drawn at rest, and the student can
  // start the flight themselves even when reduced motion is on (PRD 6).
  useAnimationLoop(playing, speed, (delta) => {
    setTime((previous) => Math.min(previous + delta, result.timeOfFlight))
  })

  // Stop at the landing instead of running an idle frame loop.
  useEffect(() => {
    if (playing && time >= result.timeOfFlight - 1e-9) setPlaying(false)
  }, [playing, time, result.timeOfFlight])

  const toggle = useCallback(() => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (time >= result.timeOfFlight - 1e-9) setTime(0)
    setPlaying(true)
  }, [playing, result.timeOfFlight, time])

  const reset = useCallback(() => {
    setPlaying(false)
    setTime(result.timeOfFlight)
  }, [result.timeOfFlight])

  const draw: DrawFn = useCallback(
    (ctx, width, height, theme) => {
      drawProjectileScene(ctx, { inputs, result, time, pins, showVectors }, theme, {
        width,
        height,
      })
    },
    [inputs, result, time, pins, showVectors],
  )

  const addPin = () => {
    const pin: PinnedRun = {
      id: `${Date.now()}-${pins.length}`,
      label: copy.pins.label(formatNumber(inputs.angleDeg, 0), formatNumber(inputs.speed, 0)),
      inputs,
      result,
    }
    setPins((previous) => [...previous, pin].slice(-MAX_PINS))
  }

  const solution: SolutionStep[] = [
    {
      title: copy.solution[0],
      formula: String.raw`u_x = u\cos\theta,\quad u_y = u\sin\theta`,
      substitution:
        String.raw`u_x = ${formatNumber(result.vx)},\quad u_y = ${formatNumber(result.vy0)}` +
        String.raw`\ \text{m/s}`,
    },
    {
      title: copy.solution[1],
      formula: String.raw`T = \frac{u_y + \sqrt{u_y^2 + 2gh}}{g}`,
      substitution:
        String.raw`T = \frac{${formatNumber(result.vy0)} + \sqrt{${formatNumber(result.vy0)}^2 + ` +
        String.raw`2(${formatNumber(inputs.gravity)})(${formatNumber(inputs.height)})}}` +
        String.raw`{${formatNumber(inputs.gravity)}} = ${formatNumber(result.timeOfFlight)}` +
        String.raw`\ \text{s}`,
    },
    {
      title: copy.solution[2],
      formula: String.raw`H = h + \frac{u_y^2}{2g}`,
      substitution:
        String.raw`H = ${formatNumber(inputs.height)} + \frac{${formatNumber(result.vy0)}^2}` +
        String.raw`{2(${formatNumber(inputs.gravity)})} = ${formatNumber(result.maxHeight)}` +
        String.raw`\ \text{m}`,
    },
    {
      title: copy.solution[3],
      formula: String.raw`R = u_x T`,
      substitution:
        String.raw`R = (${formatNumber(result.vx)})(${formatNumber(result.timeOfFlight)}) = ` +
        String.raw`${formatNumber(result.range)}\ \text{m}`,
    },
    {
      title: copy.solution[4],
      formula: String.raw`v = \sqrt{u_x^2 + (gT - u_y)^2}`,
      substitution:
        String.raw`v = ${formatNumber(result.impactSpeed)}\ \text{m/s at }` +
        String.raw`${formatNumber(result.impactAngleDeg)}^\circ`,
    },
  ]

  return (
    <ModuleLayout
      spec={spec}
      action={<ShareLink href={linkFor('projectile', linkValues)} />}
      canvasLabel={copy.canvasLabel(
        `Launched at ${formatNumber(inputs.speed)} metres per second and ${formatNumber(
          inputs.angleDeg,
          0,
        )} degrees; in the air for ${formatNumber(result.timeOfFlight)} seconds over a range of ${formatNumber(
          result.range,
        )} metres.`,
      )}
      draw={draw}
      onTogglePlay={toggle}
      onReset={reset}
      note={copy.note}
      playback={
        <Playback
          playing={playing}
          speed={speed}
          onToggle={toggle}
          onReset={reset}
          onSpeedChange={setSpeed}
        />
      }
      controls={
        <div className={styles.controls}>
          <Slider
            label={copy.controls.speed}
            value={inputs.speed}
            min={PROJECTILE_RANGES.speed.min}
            max={PROJECTILE_RANGES.speed.max}
            step={1}
            unit={en.units.metrePerSecond}
            hint={`${PROJECTILE_RANGES.speed.min}–${PROJECTILE_RANGES.speed.max}`}
            onChange={(value) => update({ speed: value })}
          />
          <Slider
            label={copy.controls.angle}
            value={inputs.angleDeg}
            min={PROJECTILE_RANGES.angle.min}
            max={PROJECTILE_RANGES.angle.max}
            step={1}
            unit={en.units.degree}
            hint={`${PROJECTILE_RANGES.angle.min}–${PROJECTILE_RANGES.angle.max}`}
            onChange={(value) => update({ angleDeg: value })}
          />
          <Slider
            label={copy.controls.height}
            value={inputs.height}
            min={PROJECTILE_RANGES.height.min}
            max={PROJECTILE_RANGES.height.max}
            step={1}
            unit={en.units.metre}
            hint={`${PROJECTILE_RANGES.height.min}–${PROJECTILE_RANGES.height.max}`}
            onChange={(value) => update({ height: value })}
          />
          <Slider
            label={copy.controls.gravity}
            value={inputs.gravity}
            min={GRAVITY_RANGE.min}
            max={GRAVITY_RANGE.max}
            step={GRAVITY_STEP}
            decimals={1}
            unit={en.units.metrePerSecondSquared}
            hint={`${GRAVITY_RANGE.min}–${GRAVITY_RANGE.max}`}
            onChange={(value) => update({ gravity: value })}
          />
          <Toggle label={copy.vectors} checked={showVectors} onChange={setShowVectors} />
        </div>
      }
      results={
        <ResultsList
          items={[
            {
              label: copy.results.timeOfFlight,
              symbol: 'T',
              value: result.timeOfFlight,
              unit: en.units.second,
              hint: copy.hints.timeOfFlight,
              emphasis: true,
            },
            {
              label: copy.results.maxHeight,
              symbol: 'H',
              value: result.maxHeight,
              unit: en.units.metre,
              hint: copy.hints.maxHeight,
            },
            {
              label: copy.results.range,
              symbol: 'R',
              value: result.range,
              unit: en.units.metre,
              hint: copy.hints.range,
              emphasis: true,
            },
            {
              label: copy.results.impactSpeed,
              symbol: 'v',
              value: result.impactSpeed,
              unit: en.units.metrePerSecond,
              hint: copy.hints.impactSpeed,
            },
            {
              label: copy.results.impactAngle,
              value: result.impactAngleDeg,
              unit: en.units.degree,
              hint: copy.hints.impactAngle,
            },
          ]}
        />
      }
      solution={<SolutionSteps steps={solution} />}
      symbols={copy.symbols}
      extras={
        <PinPanel
          pins={pins}
          onPin={addPin}
          onClear={() => setPins([])}
          onRemove={(id) => setPins((previous) => previous.filter((item) => item.id !== id))}
        />
      }
    />
  )
}
