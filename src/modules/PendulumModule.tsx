import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { drawPendulumScene } from '../canvas/pendulumScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import type { DrawFn } from '../canvas/types'
import { Panel } from '../components/ui/Panel'
import { Playback } from '../components/ui/Playback'
import { ResultsList } from '../components/ui/ResultsList'
import { Slider } from '../components/ui/Slider'
import { SolutionSteps, type SolutionStep } from '../components/ui/SolutionSteps'
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { DEFAULT_GRAVITY, GRAVITY_RANGE, GRAVITY_STEP, PENDULUM_RANGES } from '../physics/constants'
import {
  advancePendulumMotion,
  correctedPeriod,
  createPendulumMotion,
  DEG,
  frequency,
  maxSpeed,
  pendulumEnergy,
  periodErrorPercent,
  smallAnglePeriod,
  type PendulumMotion,
} from '../physics/pendulum'
import { ModuleLayout } from './ModuleLayout'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'

const copy = en.modules.pendulum
const spec = findSpec('pendulum')

/** Angles kept for the fading swing trail. */
const TRAIL_LENGTH = 48

type PendulumInputs = { length: number; angleDeg: number; mass: number; gravity: number }

const INITIAL_INPUTS: PendulumInputs = {
  length: PENDULUM_RANGES.length.initial,
  angleDeg: PENDULUM_RANGES.angle.initial,
  mass: PENDULUM_RANGES.mass.initial,
  gravity: DEFAULT_GRAVITY,
}

type PendulumEnergyProps = { label: string; percent: number; value: number; tone: string }

/** One energy bar: the label, its share of the total, and the value in joules. */
function PendulumEnergy({ label, percent, value, tone }: PendulumEnergyProps) {
  return (
    <div className={styles.energyRow}>
      <span className={styles.energyLabel}>{label}</span>
      <span className={styles.energyTrack}>
        <span className={`${styles.energyFill} ${tone}`} style={{ width: `${percent}%` }} />
      </span>
      <span className={styles.energyValue}>
        {formatNumber(value)} {en.units.joule}
      </span>
    </div>
  )
}

/** Module 03 — RK4 swing with energy exchange and the two period estimates. */
export function PendulumModule() {
  const [inputs, setInputs] = useState<PendulumInputs>(INITIAL_INPUTS)
  const releaseAngle = inputs.angleDeg * DEG

  // The integrator state lives in a ref so the rAF loop never depends on a
  // stale closure, while React still re-renders from the mirrored state.
  const motionRef = useRef<PendulumMotion>(createPendulumMotion(releaseAngle))
  const [motion, setMotion] = useState<PendulumMotion>(motionRef.current)
  const [trail, setTrail] = useState<number[]>([releaseAngle])
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  const rewind = (angle: number) => {
    const fresh = createPendulumMotion(angle)
    motionRef.current = fresh
    setMotion(fresh)
    setTrail([angle])
    setPlaying(false)
  }

  const update = (patch: Partial<PendulumInputs>) => {
    const next = { ...inputs, ...patch }
    setInputs(next)
    rewind(next.angleDeg * DEG)
  }

  // The bob rests at its release angle until Play; reduced motion must not make
  // the Play button a dead control (PRD 6, "States").
  useAnimationLoop(playing, speed, (delta) => {
    const next = advancePendulumMotion(motionRef.current, inputs.length, inputs.gravity, delta)
    motionRef.current = next
    setMotion(next)
    setTrail((previous) => [...previous, next.theta].slice(-TRAIL_LENGTH))
  })

  const toggle = useCallback(() => setPlaying((previous) => !previous), [])

  const reset = useCallback(() => rewind(releaseAngle), [releaseAngle])

  // Give the skeleton a moment of stillness: pause when the tab is hidden.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) setPlaying(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  const draw: DrawFn = useCallback(
    (ctx, width, height, theme) => {
      drawPendulumScene(
        ctx,
        {
          length: inputs.length,
          theta: motion.theta,
          releaseAngle,
          trail,
          mass: inputs.mass,
        },
        theme,
        { width, height },
      )
    },
    [inputs.length, inputs.mass, motion.theta, releaseAngle, trail],
  )

  const energy = pendulumEnergy(motion.theta, motion.omega, inputs.length, inputs.mass, inputs.gravity)
  const totalEnergy = useMemo(
    () => pendulumEnergy(releaseAngle, 0, inputs.length, inputs.mass, inputs.gravity).total,
    [releaseAngle, inputs.length, inputs.mass, inputs.gravity],
  )
  const angleNow = motion.theta / DEG
  const share = (value: number) => (totalEnergy > 0 ? (value / totalEnergy) * 100 : 0)
  const rows = [
    { label: copy.energy.kinetic, percent: share(energy.kinetic), value: energy.kinetic, tone: styles.kinetic },
    { label: copy.energy.potential, percent: share(energy.potential), value: energy.potential, tone: styles.potential },
    { label: copy.energy.total, percent: 100, value: energy.total, tone: styles.total },
  ]

  const t0 = smallAnglePeriod(inputs.length, inputs.gravity)
  const tCorrected = correctedPeriod(inputs.length, inputs.gravity, releaseAngle)

  const solution: SolutionStep[] = [
    {
      title: copy.solution[0],
      formula: String.raw`T_0 = 2\pi\sqrt{\frac{L}{g}}`,
      substitution:
        String.raw`T_0 = 2\pi\sqrt{\frac{${formatNumber(inputs.length)}}{` +
        String.raw`${formatNumber(inputs.gravity)}}} = ${formatNumber(t0)}\ \text{s}`,
      note: copy.smallAngleNote,
    },
    {
      title: copy.solution[1],
      formula: String.raw`T \approx T_0\left(1 + \frac{\theta_0^2}{16} + \frac{11\theta_0^4}{3072}\right)`,
      substitution:
        String.raw`\theta_0 = ${formatNumber(releaseAngle, 3)}\ \text{rad}` +
        String.raw`\Rightarrow T = ${formatNumber(tCorrected)}\ \text{s}`,
    },
    {
      title: copy.solution[2],
      formula: String.raw`v_{\max} = \sqrt{2gL(1 - \cos\theta_0)}`,
      substitution:
        String.raw`v_{\max} = \sqrt{2(${formatNumber(inputs.gravity)})(${formatNumber(
          inputs.length,
        )})(1 - \cos ${formatNumber(inputs.angleDeg, 0)}^\circ)} = ` +
        String.raw`${formatNumber(maxSpeed(inputs.length, inputs.gravity, releaseAngle))}\ \text{m/s}`,
    },
  ]

  return (
    <ModuleLayout
      spec={spec}
      canvasLabel={copy.canvasLabel(
        `A ${formatNumber(inputs.mass)} kilogram bob on a ${formatNumber(inputs.length)} metre rod ` +
          `released from ${formatNumber(inputs.angleDeg, 0)} degrees; currently at ` +
          `${formatNumber(angleNow, 1)} degrees, with a small-angle period of ${formatNumber(t0)} seconds.`,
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
            label={copy.controls.length}
            value={inputs.length}
            min={PENDULUM_RANGES.length.min}
            max={PENDULUM_RANGES.length.max}
            step={0.1}
            decimals={1}
            unit={en.units.metre}
            hint={`${PENDULUM_RANGES.length.min}–${PENDULUM_RANGES.length.max}`}
            onChange={(value) => update({ length: value })}
          />
          <Slider
            label={copy.controls.angle}
            value={inputs.angleDeg}
            min={PENDULUM_RANGES.angle.min}
            max={PENDULUM_RANGES.angle.max}
            step={1}
            unit={en.units.degree}
            hint={`${PENDULUM_RANGES.angle.min}–${PENDULUM_RANGES.angle.max}`}
            onChange={(value) => update({ angleDeg: value })}
          />
          <Slider
            label={copy.controls.mass}
            value={inputs.mass}
            min={PENDULUM_RANGES.mass.min}
            max={PENDULUM_RANGES.mass.max}
            step={0.1}
            decimals={1}
            unit={en.units.kilogram}
            hint={copy.massNote}
            onChange={(value) => update({ mass: value })}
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
        </div>
      }
      results={
        <ResultsList
          items={[
            {
              label: copy.results.smallPeriod,
              symbol: 'T₀',
              value: t0,
              unit: en.units.second,
              hint: copy.hints.smallPeriod,
              emphasis: true,
            },
            {
              label: copy.results.correctedPeriod,
              symbol: 'T',
              value: tCorrected,
              unit: en.units.second,
              hint: copy.hints.correctedPeriod,
              emphasis: true,
            },
            {
              label: copy.results.error,
              value: periodErrorPercent(inputs.length, inputs.gravity, releaseAngle),
              unit: en.units.percent,
              hint: copy.hints.error,
            },
            {
              label: copy.results.maxSpeed,
              symbol: 'v',
              value: maxSpeed(inputs.length, inputs.gravity, releaseAngle),
              unit: en.units.metrePerSecond,
              hint: copy.hints.maxSpeed,
            },
            {
              label: copy.results.frequency,
              symbol: 'f',
              value: frequency(t0),
              unit: en.units.hertz,
              hint: copy.hints.frequency,
            },
          ]}
        />
      }
      solution={<SolutionSteps steps={solution} />}
      symbols={copy.symbols}
      extras={
        <Panel label={copy.energy.title}>
          <div className={styles.energy}>
            {rows.map((row) => (
              <PendulumEnergy key={row.label} {...row} />
            ))}
            <p className={styles.energyFoot}>
              {copy.angleReadout}: {formatNumber(angleNow, 1)} {en.units.degree}
            </p>
          </div>
        </Panel>
      }
    />
  )
}

