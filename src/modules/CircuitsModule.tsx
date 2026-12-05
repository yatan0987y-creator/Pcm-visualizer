import { useCallback, useMemo, useState } from 'react'
import { drawCircuitScene } from '../canvas/circuitScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import { useReducedMotion } from '../canvas/useReducedMotion'
import type { DrawFn } from '../canvas/types'
import { Panel } from '../components/ui/Panel'
import { Playback } from '../components/ui/Playback'
import { PresetRow } from '../components/ui/PresetRow'
import { ResultsList } from '../components/ui/ResultsList'
import { SegmentedControl, type SegmentOption } from '../components/ui/SegmentedControl'
import { ShareLink } from '../components/ui/ShareLink'
import { Slider } from '../components/ui/Slider'
import { SolutionSteps } from '../components/ui/SolutionSteps'
import { en } from '../i18n/en'
import { clamp, formatNumber } from '../lib/number'
import {
  choiceFrom,
  currentHashValues,
  linkFor,
  numberFrom,
  type LinkValues,
} from '../lib/moduleLink'
import { useLinkSync } from '../lib/useLinkSync'
import { CIRCUIT_RANGES, DEFAULT_RESISTANCES, RESISTOR_COUNT } from '../physics/constants'
import { solveCircuit, type CircuitMode } from '../physics/circuits'
import { ModuleLayout } from './ModuleLayout'
import { circuitSolution } from './circuits/solution'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'
import { CIRCUIT_EXAMPLES } from './presets'

const copy = en.modules.circuits
const spec = findSpec('circuits')

const MODE_OPTIONS: SegmentOption<CircuitMode>[] = [
  { value: 'series', label: copy.modes.series },
  { value: 'parallel', label: copy.modes.parallel },
]

const MODES: CircuitMode[] = ['series', 'parallel']

const COUNT_OPTIONS: SegmentOption<string>[] = Array.from(
  { length: RESISTOR_COUNT.max - RESISTOR_COUNT.min + 1 },
  (_, index) => String(RESISTOR_COUNT.min + index),
).map((count) => ({ value: count, label: count }))

/** Values a newly added resistor starts from, so a 4 Ω pair grows predictably. */
const SPARE_RESISTANCES = [4, 6, 8, 10]

/** A shared link restores the whole circuit; junk falls back to the defaults. */
function circuitFromHash(): { mode: CircuitMode; voltage: number; resistances: number[] } {
  const values = currentHashValues()
  const count = clamp(
    Math.round(numberFrom(values, 'count', DEFAULT_RESISTANCES.length)),
    RESISTOR_COUNT.min,
    RESISTOR_COUNT.max,
  )
  return {
    mode: choiceFrom(values, 'mode', MODES, 'series'),
    voltage: clamp(
      numberFrom(values, 'voltage', CIRCUIT_RANGES.voltage.initial),
      CIRCUIT_RANGES.voltage.min,
      CIRCUIT_RANGES.voltage.max,
    ),
    // Every resistor is clamped to the 1–100 Ω guard, so no link can short us out.
    resistances: Array.from({ length: count }, (_, index) =>
      clamp(
        numberFrom(values, `r${index + 1}`, SPARE_RESISTANCES[index]),
        CIRCUIT_RANGES.resistance.min,
        CIRCUIT_RANGES.resistance.max,
      ),
    ),
  }
}

/** Module 04 — series / parallel solver with a schematic that shows current. */
export function CircuitsModule() {
  const reducedMotion = useReducedMotion()
  const [initial] = useState(circuitFromHash)
  const [mode, setMode] = useState<CircuitMode>(initial.mode)
  const [voltage, setVoltage] = useState(initial.voltage)
  const [resistances, setResistances] = useState<number[]>(initial.resistances)
  const [elapsed, setElapsed] = useState(0)
  // Reduced motion means the current must not start flowing on its own; the
  // Play button starts it (PRD 6, "States").
  const [flowing, setFlowing] = useState(() => !reducedMotion)
  const [speed, setSpeed] = useState(1)

  // Every slider in the circuit board is mirrored into the address bar.
  const linkValues: LinkValues = {
    mode,
    voltage,
    count: resistances.length,
    ...Object.fromEntries(resistances.map((value, index) => [`r${index + 1}`, value])),
  }
  useLinkSync('circuits', linkValues)

  const result = useMemo(() => solveCircuit(mode, voltage, resistances), [
    mode,
    voltage,
    resistances,
  ])

  // The dots are ambient, not a finite simulation, so time never needs a reset.
  useAnimationLoop(flowing, speed, (delta) => {
    setElapsed((previous) => previous + delta)
  })

  const setCount = (count: string) => {
    const next = Number.parseInt(count, 10)
    setResistances((previous) => {
      if (next === previous.length) return previous
      if (next < previous.length) return previous.slice(0, next)
      return [...previous, ...SPARE_RESISTANCES.slice(previous.length, next)]
    })
  }

  const setResistance = (index: number, value: number) => {
    setResistances((previous) => previous.map((item, i) => (i === index ? value : item)))
  }

  const toggle = useCallback(() => setFlowing((previous) => !previous), [])
  const reset = useCallback(() => {
    setFlowing(false)
    setElapsed(0)
  }, [])

  const draw: DrawFn = useCallback(
    (ctx, width, height, theme) => {
      drawCircuitScene(ctx, { result, elapsed }, theme, { width, height })
    },
    [result, elapsed],
  )

  const solution = circuitSolution(result)

  return (
    <ModuleLayout
      spec={spec}
      action={<ShareLink href={linkFor('circuits', linkValues)} />}
      canvasLabel={copy.canvasLabel(
        `${mode === 'series' ? 'Series' : 'Parallel'} circuit: a ${formatNumber(
          result.voltage,
          1,
        )} volt battery driving ${result.resistors.length} resistors, equivalent resistance ${formatNumber(
          result.equivalentResistance,
        )} ohms and total current ${formatNumber(result.totalCurrent)} amperes.`,
      )}
      draw={draw}
      onTogglePlay={toggle}
      onReset={reset}
      note={copy.schematic.caption}
      playback={
        <Playback
          playing={flowing}
          speed={speed}
          onToggle={toggle}
          onReset={reset}
          onSpeedChange={setSpeed}
          showSpeed={false}
        />
      }
      controls={
        <div className={styles.controls}>
          <PresetRow
            items={CIRCUIT_EXAMPLES}
            onSelect={(example) => {
              setMode(example.mode)
              setVoltage(example.voltage)
              setResistances([...example.resistances])
            }}
          />
          <SegmentedControl
            label={copy.controls.mode}
            options={MODE_OPTIONS}
            value={mode}
            onChange={setMode}
          />
          <Slider
            label={copy.controls.voltage}
            value={voltage}
            min={CIRCUIT_RANGES.voltage.min}
            max={CIRCUIT_RANGES.voltage.max}
            step={1}
            unit={en.units.volt}
            hint={`${CIRCUIT_RANGES.voltage.min}—${CIRCUIT_RANGES.voltage.max}`}
            onChange={setVoltage}
          />
          <SegmentedControl
            label={copy.controls.count}
            options={COUNT_OPTIONS}
            value={String(resistances.length)}
            onChange={setCount}
          />
          {resistances.map((resistance, index) => (
            <Slider
              key={index}
              label={copy.controls.resistance(index + 1)}
              value={resistance}
              min={CIRCUIT_RANGES.resistance.min}
              max={CIRCUIT_RANGES.resistance.max}
              step={1}
              unit={en.units.ohm}
              hint={`${CIRCUIT_RANGES.resistance.min}—${CIRCUIT_RANGES.resistance.max}`}
              onChange={(value) => setResistance(index, value)}
            />
          ))}
        </div>
      }
      results={
        <ResultsList
          items={[
            {
              label: copy.results.equivalentResistance,
              symbol: 'R_eq',
              value: result.equivalentResistance,
              unit: en.units.ohm,
              hint: copy.hints.equivalentResistance,
              emphasis: true,
            },
            {
              label: copy.results.totalCurrent,
              symbol: 'I',
              value: result.totalCurrent,
              unit: en.units.ampere,
              hint: copy.hints.totalCurrent,
              emphasis: true,
            },
            {
              label: copy.results.totalPower,
              symbol: 'P',
              value: result.totalPower,
              unit: en.units.watt,
              hint: copy.hints.totalPower,
            },
          ]}
        />
      }
      solution={<SolutionSteps steps={solution} />}
      symbols={copy.symbols}
      extras={
        <Panel label={copy.table.title}>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <caption>{copy.table.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">{copy.table.resistor}</th>
                  <th scope="col">{copy.table.resistance}</th>
                  <th scope="col">{copy.table.voltage}</th>
                  <th scope="col">{copy.table.current}</th>
                  <th scope="col">{copy.table.power}</th>
                </tr>
              </thead>
              <tbody>
                {result.resistors.map((resistor, index) => (
                  <tr key={index}>
                    {/* The labels repeat the header text so each cell can stand alone on a phone. */}
                    <td data-label={copy.table.resistor}>{`R${index + 1}`}</td>
                    <td data-label={copy.table.resistance}>
                      {`${formatNumber(resistor.resistance)} ${en.units.ohm}`}
                    </td>
                    <td data-label={copy.table.voltage}>
                      {`${formatNumber(resistor.voltage)} ${en.units.volt}`}
                    </td>
                    <td data-label={copy.table.current}>
                      {`${formatNumber(resistor.current)} ${en.units.ampere}`}
                    </td>
                    <td data-label={copy.table.power}>
                      {`${formatNumber(resistor.power)} ${en.units.watt}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      }
    />
  )
}
