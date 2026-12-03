import { useCallback, useEffect, useMemo, useState } from 'react'
import { drawProjectileScene, type PinnedRun } from '../canvas/projectileScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import type { DrawFn } from '../canvas/types'
import { Panel } from '../components/ui/Panel'
import { Playback } from '../components/ui/Playback'
import { ResultsList } from '../components/ui/ResultsList'
import { Slider } from '../components/ui/Slider'
import { SolutionSteps, type SolutionStep } from '../components/ui/SolutionSteps'
import { Toggle } from '../components/ui/Toggle'
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { DEFAULT_GRAVITY, GRAVITY_RANGE, GRAVITY_STEP, PROJECTILE_RANGES } from '../physics/constants'
import { solveProjectile, type ProjectileInputs } from '../physics/projectile'
import { ModuleLayout } from './ModuleLayout'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'

const copy = en.modules.projectile
const spec = findSpec('projectile')

const INITIAL_INPUTS: ProjectileInputs = {
  speed: PROJECTILE_RANGES.speed.initial,
  angleDeg: PROJECTILE_RANGES.angle.initial,
  height: PROJECTILE_RANGES.height.initial,
  gravity: DEFAULT_GRAVITY,
}

/** The PRD allows three pinned runs so the canvas never turns into spaghetti. */
const MAX_PINS = 3

/** Module 01 — projectile flight with velocity vectors and pinned comparisons. */
export function ProjectileModule() {
  const [inputs, setInputs] = useState<ProjectileInputs>(INITIAL_INPUTS)
  const result = useMemo(() => solveProjectile(inputs), [inputs])
  const [time, setTime] = useState(() => result.timeOfFlight)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showVectors, setShowVectors] = useState(true)
  const [pins, setPins] = useState<PinnedRun[]>([])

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
        <Panel label={copy.pins.title}>
          <div className={styles.pinActions}>
            <button
              type="button"
              className={styles.pinButton}
              onClick={addPin}
              disabled={pins.length >= MAX_PINS}
            >
              {copy.pins.pin}
            </button>
            {pins.length > 0 ? (
              <button type="button" className={styles.clearButton} onClick={() => setPins([])}>
                {copy.pins.clear}
              </button>
            ) : null}
          </div>
          {pins.length === 0 ? (
            <p className={styles.pinEmpty}>{copy.pins.empty}</p>
          ) : (
            <ul className={styles.pinList}>
              {pins.map((pin) => (
                <li key={pin.id} className={styles.pinRow}>
                  <span className={styles.pinLabel}>{pin.label}</span>
                  <span className={styles.pinValue}>
                    {formatNumber(pin.result.range)} {en.units.metre} ·{' '}
                    {formatNumber(pin.result.timeOfFlight)} {en.units.second}
                  </span>
                  <button
                    type="button"
                    className={styles.pinRemove}
                    aria-label={`Remove pinned run ${pin.label}`}
                    onClick={() =>
                      setPins((previous) => previous.filter((item) => item.id !== pin.id))
                    }
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
          {pins.length >= MAX_PINS ? (
            <p className={styles.pinEmpty}>{copy.pins.full}</p>
          ) : null}
        </Panel>
      }
    />
  )
}
