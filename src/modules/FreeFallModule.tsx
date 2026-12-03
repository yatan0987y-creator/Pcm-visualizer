import { useCallback, useEffect, useMemo, useState } from 'react'
import { drawFreeFallScene } from '../canvas/freefallScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import type { DrawFn } from '../canvas/types'
import { Playback } from '../components/ui/Playback'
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
import {
  DEFAULT_GRAVITY,
  FREE_FALL_RANGES,
  GRAVITY_PRESETS,
  GRAVITY_RANGE,
  GRAVITY_STEP,
} from '../physics/constants'
import {
  clampFreeFallInputs,
  heightAt,
  solveFreeFall,
  speedAt,
  type FreeFallInputs,
} from '../physics/freefall'
import { ModuleLayout } from './ModuleLayout'
import { ComparePanel } from './freefall/ComparePanel'
import { freeFallSolution } from './freefall/solution'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'

const copy = en.modules['free-fall']
const spec = findSpec('free-fall')

type PresetId = string

const PRESET_OPTIONS: SegmentOption<PresetId>[] = [
  ...GRAVITY_PRESETS.map((preset) => ({ value: preset.id, label: preset.label })),
  { value: 'custom', label: copy.custom },
]

const SECOND_OPTIONS = PRESET_OPTIONS.filter((option) => option.value !== 'custom')

const INITIAL_INPUTS: FreeFallInputs = {
  height: FREE_FALL_RANGES.height.initial,
  initialSpeed: FREE_FALL_RANGES.initialSpeed.initial,
  gravity: DEFAULT_GRAVITY,
}

/** Which preset a gravity value belongs to, so a shared link lights the right chip. */
function presetFor(gravity: number): PresetId {
  const match = GRAVITY_PRESETS.find((option) => Math.abs(option.g - gravity) < 0.05)
  return match ? match.id : 'custom'
}

/** A shared link restores the sliders; junk falls back to the defaults (PRD 6). */
function inputsFromHash(): FreeFallInputs {
  const values = valuesFromHash(typeof window === 'undefined' ? '' : window.location.hash)
  return clampFreeFallInputs({
    height: numberFrom(values, 'height', INITIAL_INPUTS.height),
    initialSpeed: numberFrom(values, 'v0', INITIAL_INPUTS.initialSpeed),
    gravity: numberFrom(values, 'g', INITIAL_INPUTS.gravity),
  })
}

/** Module 02 — a drop on a height scale, with height–time and speed–time graphs. */
export function FreeFallModule() {
  const [inputs, setInputs] = useState<FreeFallInputs>(inputsFromHash)
  const [preset, setPreset] = useState<PresetId>(() => presetFor(inputs.gravity))
  const result = useMemo(() => solveFreeFall(inputs), [inputs])
  const [time, setTime] = useState(() => result.timeToGround)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  // Compare mode (PRD 5.2, P1): a second object under another gravity preset.
  const [compare, setCompare] = useState(false)
  // Default to the pair the PRD names: Earth on the sliders, Moon beside it.
  const [comparePreset, setComparePreset] = useState<PresetId>(() =>
    presetFor(inputs.gravity) === 'moon' ? 'earth' : 'moon',
  )
  const compareGravity = GRAVITY_PRESETS.find((item) => item.id === comparePreset)?.g ?? 1.62
  const secondResult = useMemo(
    () => solveFreeFall({ ...inputs, gravity: compareGravity }),
    [inputs, compareGravity],
  )
  // Both objects fall at once, so the timeline has to outlast the slower drop.
  const horizon = compare
    ? Math.max(result.timeToGround, secondResult.timeToGround)
    : result.timeToGround
  const firstLabel = GRAVITY_PRESETS.find((item) => item.id === preset)?.label ?? copy.custom
  const secondLabel = GRAVITY_PRESETS.find((item) => item.id === comparePreset)?.label ?? copy.custom

  const linkValues = { height: inputs.height, v0: inputs.initialSpeed, g: inputs.gravity }
  useLinkSync('free-fall', linkValues)

  const update = (patch: Partial<FreeFallInputs>) => {
    const next = { ...inputs, ...patch }
    setInputs(next)
    // Park on the end of the slower drop, so compare mode keeps both objects.
    const slower = compare ? solveFreeFall({ ...next, gravity: compareGravity }).timeToGround : 0
    setTime(Math.max(solveFreeFall(next).timeToGround, slower))
    setPlaying(false)
  }

  const choosePreset = (id: PresetId) => {
    setPreset(id)
    const chosen = GRAVITY_PRESETS.find((item) => item.id === id)
    if (chosen) update({ gravity: chosen.g })
  }

  // The drop starts at rest on the ground line; Play is always available, even
  // when the OS asks for reduced motion, because the student starts it.
  useAnimationLoop(playing, speed, (delta) => {
    setTime((previous) => Math.min(previous + delta, horizon))
  })

  useEffect(() => {
    if (playing && time >= horizon - 1e-9) setPlaying(false)
  }, [playing, time, horizon])

  const toggle = useCallback(() => {
    if (playing) {
      setPlaying(false)
      return
    }
    if (time >= horizon - 1e-9) setTime(0)
    setPlaying(true)
  }, [playing, horizon, time])

  const reset = useCallback(() => {
    setPlaying(false)
    setTime(horizon)
  }, [horizon])

  const draw: DrawFn = useCallback(
    (ctx, width, height, theme) => {
      const shared = { inputs, result, time }
      const state = compare
        ? { ...shared, compare: { inputs: { ...inputs, gravity: compareGravity }, result: secondResult } }
        : shared
      drawFreeFallScene(ctx, state, theme, { width, height })
    },
    [inputs, result, time, compare, compareGravity, secondResult],
  )

  const currentHeight = heightAt(time, inputs)
  const currentSpeed = speedAt(time, inputs)
  const fallen = Math.max(inputs.height - currentHeight, 0)

  const solution = freeFallSolution(inputs, result)
  return (
    <ModuleLayout
      spec={spec}
      action={<ShareLink href={linkFor('free-fall', linkValues)} />}
      canvasLabel={copy.canvasLabel(
        `Dropped from ${formatNumber(inputs.height)} metres under gravity ${formatNumber(inputs.gravity)} ` +
          `metres per second squared; lands after ${formatNumber(result.timeToGround)} seconds at ` +
          `${formatNumber(result.impactSpeed)} metres per second.` +
          (compare
            ? ` A second object under ${secondLabel} gravity lands after ${formatNumber(secondResult.timeToGround)} seconds.`
            : ''),
      )}
      draw={draw}
      onTogglePlay={toggle}
      onReset={reset}
      note={copy.trail}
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
            label={copy.controls.height}
            value={inputs.height}
            min={FREE_FALL_RANGES.height.min}
            max={FREE_FALL_RANGES.height.max}
            step={1}
            unit={en.units.metre}
            hint={`${FREE_FALL_RANGES.height.min}–${FREE_FALL_RANGES.height.max}`}
            onChange={(value) => update({ height: value })}
          />
          <Slider
            label={copy.controls.initialSpeed}
            value={inputs.initialSpeed}
            min={FREE_FALL_RANGES.initialSpeed.min}
            max={FREE_FALL_RANGES.initialSpeed.max}
            step={1}
            unit={en.units.metrePerSecond}
            hint={`${FREE_FALL_RANGES.initialSpeed.min}–${FREE_FALL_RANGES.initialSpeed.max}`}
            onChange={(value) => update({ initialSpeed: value })}
          />
          <SegmentedControl
            label={copy.controls.gravity}
            options={PRESET_OPTIONS}
            value={preset}
            onChange={choosePreset}
          />
          <Slider
            label={copy.controls.customGravity}
            value={inputs.gravity}
            min={GRAVITY_RANGE.min}
            max={GRAVITY_RANGE.max}
            step={GRAVITY_STEP}
            decimals={1}
            unit={en.units.metrePerSecondSquared}
            hint={`${GRAVITY_RANGE.min}–${GRAVITY_RANGE.max}`}
            onChange={(value) => {
              setPreset('custom')
              update({ gravity: value })
            }}
          />
          <Toggle
            label={copy.compare.toggle}
            hint={copy.compare.toggleHint}
            checked={compare}
            onChange={(next) => {
              setCompare(next)
              setPlaying(false)
              setTime(next ? Math.max(result.timeToGround, secondResult.timeToGround) : result.timeToGround)
            }}
          />
          {compare ? (
            <SegmentedControl
              label={copy.compare.second}
              options={SECOND_OPTIONS}
              value={comparePreset}
              onChange={setComparePreset}
            />
          ) : null}
        </div>
      }
      results={
        <ResultsList
          live={!playing}
          items={[
            {
              label: copy.results.timeToGround,
              symbol: 'T',
              value: result.timeToGround,
              unit: en.units.second,
              hint: copy.hints.timeToGround,
              emphasis: true,
            },
            {
              label: copy.results.impactSpeed,
              symbol: 'v',
              value: result.impactSpeed,
              unit: en.units.metrePerSecond,
              hint: copy.hints.impactSpeed,
              emphasis: true,
            },
            {
              label: copy.results.heightNow,
              symbol: 'h',
              value: currentHeight,
              unit: en.units.metre,
              hint: copy.hints.heightNow,
            },
            {
              label: copy.results.speedNow,
              value: currentSpeed,
              unit: en.units.metrePerSecond,
              hint: copy.hints.speedNow,
            },
          ]}
        />
      }
      symbols={copy.symbols}
      extras={
        compare ? (
          <ComparePanel
            first={{ label: firstLabel, result }}
            second={{ label: secondLabel, result: secondResult }}
          />
        ) : undefined
      }
      solution={
        <>
          <p className={styles.asideNote}>
            {`${copy.fallen} ${formatNumber(fallen)} ${en.units.metre} · ${formatNumber(time)} ${en.units.second}`}
          </p>
          <SolutionSteps steps={solution} />
        </>
      }
    />
  )
}


