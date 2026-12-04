import { useCallback, useEffect, useMemo, useState } from 'react'
import { drawProjectileScene, type PinnedRun } from '../canvas/projectileScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import type { DrawFn } from '../canvas/types'
import { Playback } from '../components/ui/Playback'
import { PresetRow } from '../components/ui/PresetRow'
import { ResultsList } from '../components/ui/ResultsList'
import { SegmentedControl, type SegmentOption } from '../components/ui/SegmentedControl'
import { ShareLink } from '../components/ui/ShareLink'
import { Slider } from '../components/ui/Slider'
import { SolutionSteps } from '../components/ui/SolutionSteps'
import { Toggle } from '../components/ui/Toggle'
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { linkFor, numberFrom, valuesFromHash } from '../lib/moduleLink'
import { useLinkSync } from '../lib/useLinkSync'
import { DEFAULT_GRAVITY, GRAVITY_RANGE, GRAVITY_STEP, PROJECTILE_RANGES } from '../physics/constants'
import {
  clampProjectileInputs,
  judgeShot,
  randomTarget,
  solveProjectile,
  TARGET_RADIUS,
  type ProjectileInputs,
  type TargetVerdict,
} from '../physics/projectile'
import { ModuleLayout } from './ModuleLayout'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'
import { ChallengePanel } from './projectile/ChallengePanel'
import { MAX_PINS, PinPanel } from './projectile/PinPanel'
import { projectileResults } from './projectile/results'
import { projectileSolution } from './projectile/solution'
import { PROJECTILE_EXAMPLES } from './presets'

const copy = en.modules.projectile
const spec = findSpec('projectile')

/** Sandbox is the default; Challenge hides the simulator's conveniences. */
type ProjectileMode = 'sandbox' | 'challenge'

const MODE_OPTIONS: SegmentOption<ProjectileMode>[] = [
  { value: 'sandbox', label: copy.challenge.sandbox },
  { value: 'challenge', label: copy.challenge.challenge },
]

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

/** Module 01 â€” projectile flight with velocity vectors and pinned comparisons. */
export function ProjectileModule() {
  const [inputs, setInputs] = useState<ProjectileInputs>(inputsFromHash)
  const result = useMemo(() => solveProjectile(inputs), [inputs])
  const [time, setTime] = useState(() => result.timeOfFlight)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [showVectors, setShowVectors] = useState(true)
  const [pins, setPins] = useState<PinnedRun[]>([])
  const [mode, setMode] = useState<ProjectileMode>('sandbox')
  const [target, setTarget] = useState(() => randomTarget())
  const [attempts, setAttempts] = useState(0)
  const [verdict, setVerdict] = useState<TargetVerdict | null>(null)
  // True while a challenge shot is still in the air.
  const [shotInFlight, setShotInFlight] = useState(false)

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
    // The old verdict described the old arc, so it goes with it.
    setVerdict(null)
    setShotInFlight(false)
  }

  // Nothing auto-plays: the arc is already drawn at rest, and the student can
  // start the flight themselves even when reduced motion is on (PRD 6).
  useAnimationLoop(playing, speed, (delta) => {
    setTime((previous) => Math.min(previous + delta, result.timeOfFlight))
  })

  // Land the flight: stop the loop, and judge the shot in challenge mode.
  useEffect(() => {
    if (!playing || time < result.timeOfFlight - 1e-9) return
    setPlaying(false)
    if (mode !== 'challenge' || !shotInFlight) return
    setShotInFlight(false)
    setVerdict(judgeShot(result.range, target))
    setAttempts((previous) => previous + 1)
  }, [playing, time, result.timeOfFlight, mode, shotInFlight, result.range, target])

  /** Challenge launch: fire the current settings from t = 0 at the target. */
  const launch = useCallback(() => {
    setVerdict(null)
    setShotInFlight(true)
    setTime(0)
    setPlaying(true)
  }, [])

  const newTarget = () => {
    setTarget(randomTarget())
    setVerdict(null)
    setAttempts(0)
    setShotInFlight(false)
  }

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
      drawProjectileScene(
        ctx,
        {
          inputs,
          result,
          time,
          pins,
          showVectors,
          target: mode === 'challenge' ? { distance: target, radius: TARGET_RADIUS } : null,
        },
        theme,
        { width, height },
      )
    },
    [inputs, result, time, pins, showVectors, mode, target],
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
      note={mode === 'challenge' ? undefined : copy.note}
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
          <PresetRow
            items={PROJECTILE_EXAMPLES}
            onSelect={(example) => update(example.values)}
          />
          <SegmentedControl
            label={copy.challenge.mode}
            options={MODE_OPTIONS}
            value={mode}
            onChange={setMode}
          />
          <Slider
            label={copy.controls.speed}
            value={inputs.speed}
            min={PROJECTILE_RANGES.speed.min}
            max={PROJECTILE_RANGES.speed.max}
            step={1}
            unit={en.units.metrePerSecond}
            hint={`${PROJECTILE_RANGES.speed.min}â€“${PROJECTILE_RANGES.speed.max}`}
            onChange={(value) => update({ speed: value })}
          />
          <Slider
            label={copy.controls.angle}
            value={inputs.angleDeg}
            min={PROJECTILE_RANGES.angle.min}
            max={PROJECTILE_RANGES.angle.max}
            step={1}
            unit={en.units.degree}
            hint={`${PROJECTILE_RANGES.angle.min}â€“${PROJECTILE_RANGES.angle.max}`}
            onChange={(value) => update({ angleDeg: value })}
          />
          <Slider
            label={copy.controls.height}
            value={inputs.height}
            min={PROJECTILE_RANGES.height.min}
            max={PROJECTILE_RANGES.height.max}
            step={1}
            unit={en.units.metre}
            hint={`${PROJECTILE_RANGES.height.min}â€“${PROJECTILE_RANGES.height.max}`}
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
            hint={`${GRAVITY_RANGE.min}â€“${GRAVITY_RANGE.max}`}
            onChange={(value) => update({ gravity: value })}
          />
          <Toggle label={copy.vectors} checked={showVectors} onChange={setShowVectors} />
        </div>
      }
      results={<ResultsList items={projectileResults(result)} />}
      solution={<SolutionSteps steps={projectileSolution(inputs, result)} />}
      symbols={copy.symbols}
      extras={
        mode === 'challenge' ? (
          <ChallengePanel
            target={target}
            attempts={attempts}
            verdict={verdict}
            onLaunch={launch}
            onNewTarget={newTarget}
          />
        ) : (
          <PinPanel
            pins={pins}
            onPin={addPin}
            onClear={() => setPins([])}
            onRemove={(id) => setPins((previous) => previous.filter((item) => item.id !== id))}
          />
        )
      }
    />
  )
}
