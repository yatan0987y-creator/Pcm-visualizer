/**
 * Exam-style example setups (Phase D).
 *
 * An example carries input values only — never a result. The label comes from
 * `src/i18n/en.ts` and the detail line is formatted from the values themselves,
 * so a chip can never advertise a number the sliders do not actually load.
 * Gravity is looked up in the shared planet list, which is why a free-fall
 * example also lights the matching gravity chip.
 */
import type { PresetItem } from '../components/ui/PresetRow'
import { en } from '../i18n/en'
import { formatNumber } from '../lib/number'
import { DEFAULT_GRAVITY, GRAVITY_PRESETS } from '../physics/constants'
import type { CircuitMode } from '../physics/circuits'
import type { FreeFallInputs } from '../physics/freefall'
import type { PendulumInputs } from '../physics/pendulum'
import type { ProjectileInputs } from '../physics/projectile'

const units = en.units

/** One example: the chip's words plus the values it loads. */
export type Example<T> = PresetItem & { values: T }

/** A circuit example sets the whole board, so the mode and list come along. */
export type CircuitExample = PresetItem & {
  mode: CircuitMode
  voltage: number
  resistances: number[]
}

function withUnit(value: number | undefined, unit: string, decimals = 0): string {
  return `${formatNumber(value ?? 0, decimals)} ${unit}`
}

/** "45 m · 0 m/s · Moon" — a gravity is named by its planet when it has one. */
function planetLabel(gravity: number): string {
  return GRAVITY_PRESETS.find((preset) => Math.abs(preset.g - gravity) < 0.05)?.label ?? ''
}

function planetGravity(id: string): number {
  return GRAVITY_PRESETS.find((preset) => preset.id === id)?.g ?? DEFAULT_GRAVITY
}

function projectileExample(
  id: string,
  label: string,
  values: Partial<ProjectileInputs>,
): Example<Partial<ProjectileInputs>> {
  const detail = [
    withUnit(values.speed, units.metrePerSecond),
    withUnit(values.angleDeg, units.degree),
    withUnit(values.height, units.metre),
  ].join(' · ')
  return { id, label, detail, values }
}

function freeFallExample(
  id: string,
  label: string,
  values: FreeFallInputs,
): Example<FreeFallInputs> {
  const detail = [
    withUnit(values.height, units.metre),
    withUnit(values.initialSpeed, units.metrePerSecond),
    planetLabel(values.gravity),
  ]
    .filter(Boolean)
    .join(' · ')
  return { id, label, detail, values }
}

function pendulumExample(
  id: string,
  label: string,
  values: Partial<PendulumInputs>,
): Example<Partial<PendulumInputs>> {
  const detail = [withUnit(values.length, units.metre), withUnit(values.angleDeg, units.degree)]
  return { id, label, detail: detail.join(' · '), values }
}

function circuitExample(
  id: string,
  label: string,
  mode: CircuitMode,
  voltage: number,
  resistances: number[],
): CircuitExample {
  const detail = [withUnit(voltage, units.volt), en.modules.circuits.examples.count(resistances.length)]
  return { id, label, detail: detail.join(' · '), mode, voltage, resistances }
}

const copy = {
  projectile: en.modules.projectile.examples,
  freeFall: en.modules['free-fall'].examples,
  pendulum: en.modules.pendulum.examples,
  circuits: en.modules.circuits.examples,
}

/** Three textbook launches: the classic 45°, a cliff and maximum range. */
export const PROJECTILE_EXAMPLES: Example<Partial<ProjectileInputs>>[] = [
  projectileExample('classic', copy.projectile.classic, { speed: 20, angleDeg: 45, height: 0 }),
  projectileExample('cliff', copy.projectile.cliff, { speed: 15, angleDeg: 30, height: 10 }),
  projectileExample('maxRange', copy.projectile.maxRange, { speed: 30, angleDeg: 45, height: 0 }),
]

/** The same 45 m drop on two worlds, then a throw downward. */
export const FREE_FALL_EXAMPLES: Example<FreeFallInputs>[] = [
  freeFallExample('drop', copy.freeFall.drop, {
    height: 45,
    initialSpeed: 0,
    gravity: planetGravity('earth'),
  }),
  freeFallExample('moon', copy.freeFall.moon, {
    height: 45,
    initialSpeed: 0,
    gravity: planetGravity('moon'),
  }),
  freeFallExample('thrown', copy.freeFall.thrown, {
    height: 80,
    initialSpeed: 10,
    gravity: planetGravity('earth'),
  }),
]

/** Mass is deliberately absent: it never changes the period. */
export const PENDULUM_EXAMPLES: Example<Partial<PendulumInputs>>[] = [
  pendulumExample('seconds', copy.pendulum.seconds, { length: 1, angleDeg: 5 }),
  pendulumExample('bigSwing', copy.pendulum.bigSwing, { length: 1, angleDeg: 60 }),
  pendulumExample('long', copy.pendulum.long, { length: 4, angleDeg: 20 }),
]

/** Two 12 V boards plus the three-resistor parallel case. */
export const CIRCUIT_EXAMPLES: CircuitExample[] = [
  circuitExample('series', copy.circuits.series, 'series', 12, [4, 6]),
  circuitExample('parallel', copy.circuits.parallel, 'parallel', 12, [4, 6]),
  circuitExample('threeParallel', copy.circuits.threeParallel, 'parallel', 12, [10, 10, 10]),
]
