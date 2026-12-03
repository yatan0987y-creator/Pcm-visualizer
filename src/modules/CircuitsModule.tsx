import { useCallback, useMemo, useState } from 'react'
import { drawCircuitScene } from '../canvas/circuitScene'
import { useAnimationLoop } from '../canvas/useAnimationLoop'
import { useReducedMotion } from '../canvas/useReducedMotion'
import type { DrawFn } from '../canvas/types'
import { Panel } from '../components/ui/Panel'
import { Playback } from '../components/ui/Playback'
import { ResultsList } from '../components/ui/ResultsList'
import { SegmentedControl, type SegmentOption } from '../components/ui/SegmentedControl'
import { Slider } from '../components/ui/Slider'
import { SolutionSteps, type SolutionStep } from '../components/ui/SolutionSteps'
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { CIRCUIT_RANGES, DEFAULT_RESISTANCES, RESISTOR_COUNT } from '../physics/constants'
import { solveCircuit, type CircuitMode } from '../physics/circuits'
import { ModuleLayout } from './ModuleLayout'
import { findSpec } from './moduleSpecs'
import styles from './moduleStyles.module.css'

const copy = en.modules.circuits
const spec = findSpec('circuits')

const MODE_OPTIONS: SegmentOption<CircuitMode>[] = [
  { value: 'series', label: copy.modes.series },
  { value: 'parallel', label: copy.modes.parallel },
]

const COUNT_OPTIONS: SegmentOption<string>[] = Array.from(
  { length: RESISTOR_COUNT.max - RESISTOR_COUNT.min + 1 },
  (_, index) => String(RESISTOR_COUNT.min + index),
).map((count) => ({ value: count, label: count }))

/** Values a newly added resistor starts from, so a 4 Ω pair grows predictably. */
const SPARE_RESISTANCES = [4, 6, 8, 10]

/** Module 04 — series / parallel solver with a schematic that shows current. */
export function CircuitsModule() {
  const reducedMotion = useReducedMotion()
  const [mode, setMode] = useState<CircuitMode>('series')
  const [voltage, setVoltage] = useState(CIRCUIT_RANGES.voltage.initial)
  const [resistances, setResistances] = useState<number[]>([...DEFAULT_RESISTANCES])
  const [elapsed, setElapsed] = useState(0)
  // Reduced motion means the current must not start flowing on its own; the
  // Play button starts it (PRD 6, "States").
  const [flowing, setFlowing] = useState(() => !reducedMotion)
  const [speed, setSpeed] = useState(1)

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

  const solution: SolutionStep[] = [
    {
      title: copy.solution[0],
      formula:
        mode === 'series'
          ? String.raw`R_{eq} = R_1 + R_2 + \dots + R_n`
          : String.raw`\frac{1}{R_{eq}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots + \frac{1}{R_n}`,
      substitution:
        resistances
          .map((value) => String.raw`${formatNumber(value)}\ \Omega`)
          .join(mode === 'series' ? ' + ' : String.raw`\ \parallel\ `) +
        String.raw` = ${formatNumber(result.equivalentResistance)}\ \Omega`,
    },
    {
      title: copy.solution[1],
      formula: String.raw`I = \frac{V}{R_{eq}}`,
      substitution:
        String.raw`I = \frac{${formatNumber(result.voltage)}}{${formatNumber(
          result.equivalentResistance,
        )}} = ${formatNumber(result.totalCurrent)}\ \text{A}`,
    },
    {
      title: copy.solution[2],
      formula:
        mode === 'series'
          ? String.raw`V_i = I R_i,\quad P_i = V_i I`
          : String.raw`I_i = \frac{V}{R_i},\quad P_i = V I_i`,
      substitution: result.resistors
        .map(
          (resistor, index) =>
            String.raw`R_{${index + 1}}: ` +
            String.raw`${formatNumber(resistor.voltage)}\ \text{V},\ ` +
            String.raw`${formatNumber(resistor.current)}\ \text{A},\ ` +
            String.raw`${formatNumber(resistor.power)}\ \text{W}`,
        )
        .join(String.raw`\quad `),
    },
  ]
  return (
    <ModuleLayout
      spec={spec}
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
            hint={`${CIRCUIT_RANGES.voltage.min}–${CIRCUIT_RANGES.voltage.max}`}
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
              hint={`${CIRCUIT_RANGES.resistance.min}–${CIRCUIT_RANGES.resistance.max}`}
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
                    <td>{`R${index + 1}`}</td>
                    <td>{`${formatNumber(resistor.resistance)} ${en.units.ohm}`}</td>
                    <td>{`${formatNumber(resistor.voltage)} ${en.units.volt}`}</td>
                    <td>{`${formatNumber(resistor.current)} ${en.units.ampere}`}</td>
                    <td>{`${formatNumber(resistor.power)} ${en.units.watt}`}</td>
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



