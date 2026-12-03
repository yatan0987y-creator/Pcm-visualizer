import { describe, expect, it } from 'vitest'
import {
  CIRCUIT_RANGES,
  DEFAULT_GRAVITY,
  DEFAULT_RESISTANCES,
  FREE_FALL_RANGES,
  GRAVITY_PRESETS,
  GRAVITY_RANGE,
  GRAVITY_STEP,
  MIN_GRAVITY,
  PENDULUM_RANGES,
  PROJECTILE_RANGES,
  RESISTOR_COUNT,
  type InputRange,
} from './constants'

const ranges: Array<[string, InputRange]> = [
  ['gravity', GRAVITY_RANGE],
  ['projectile.speed', PROJECTILE_RANGES.speed],
  ['projectile.angle', PROJECTILE_RANGES.angle],
  ['projectile.height', PROJECTILE_RANGES.height],
  ['freeFall.height', FREE_FALL_RANGES.height],
  ['freeFall.initialSpeed', FREE_FALL_RANGES.initialSpeed],
  ['pendulum.length', PENDULUM_RANGES.length],
  ['pendulum.angle', PENDULUM_RANGES.angle],
  ['pendulum.mass', PENDULUM_RANGES.mass],
  ['circuit.voltage', CIRCUIT_RANGES.voltage],
  ['circuit.resistance', CIRCUIT_RANGES.resistance],
]

describe('input ranges', () => {
  it('always has a finite span', () => {
    for (const [name, range] of ranges) {
      expect(Number.isFinite(range.min), name).toBe(true)
      expect(Number.isFinite(range.max), name).toBe(true)
      expect(range.min, name).toBeLessThan(range.max)
    }
  })

  it('keeps every default inside its own range', () => {
    for (const [name, range] of ranges) {
      expect(range.initial, name).toBeGreaterThanOrEqual(range.min)
      expect(range.initial, name).toBeLessThanOrEqual(range.max)
    }
  })

  it('matches the projectile limits from the PRD', () => {
    expect(PROJECTILE_RANGES.speed).toEqual({ min: 1, max: 100, initial: 20 })
    expect(PROJECTILE_RANGES.angle).toEqual({ min: 0, max: 90, initial: 45 })
    expect(PROJECTILE_RANGES.height).toEqual({ min: 0, max: 50, initial: 0 })
  })

  it('matches the free fall limits from the PRD', () => {
    expect(FREE_FALL_RANGES.height).toEqual({ min: 1, max: 500, initial: 45 })
    expect(FREE_FALL_RANGES.initialSpeed).toEqual({ min: 0, max: 50, initial: 0 })
  })

  it('matches the pendulum limits from the PRD', () => {
    expect(PENDULUM_RANGES.length).toEqual({ min: 0.1, max: 5, initial: 1 })
    expect(PENDULUM_RANGES.angle).toEqual({ min: 1, max: 90, initial: 30 })
    expect(PENDULUM_RANGES.mass.min).toBe(0.1)
    expect(PENDULUM_RANGES.mass.max).toBe(10)
  })
})

describe('gravity', () => {
  it('defaults to 9.8 m/s² and never drops to zero', () => {
    expect(DEFAULT_GRAVITY).toBe(9.8)
    expect(MIN_GRAVITY).toBe(0.1)
  })

  it('opens every module on the same range and step', () => {
    expect(GRAVITY_RANGE).toEqual({ min: 0.1, max: 30, initial: 9.8 })
    expect(GRAVITY_STEP).toBe(0.1)
    expect(DEFAULT_GRAVITY).toBe(GRAVITY_RANGE.initial)
    expect(MIN_GRAVITY).toBe(GRAVITY_RANGE.min)
  })

  it('offers the planet presets from the PRD', () => {
    expect(GRAVITY_PRESETS.map((preset) => [preset.label, preset.g])).toEqual([
      ['Earth', 9.8],
      ['Moon', 1.62],
      ['Mars', 3.71],
      ['Jupiter', 24.79],
    ])
  })

  it('keeps every preset above the minimum gravity', () => {
    for (const preset of GRAVITY_PRESETS) {
      expect(preset.g, preset.label).toBeGreaterThan(MIN_GRAVITY)
    }
  })
})

describe('circuit guards', () => {
  it('never allows below 1 ohm, so a short circuit is impossible', () => {
    expect(CIRCUIT_RANGES.resistance.min).toBe(1)
    expect(CIRCUIT_RANGES.resistance.max).toBe(100)
    expect(CIRCUIT_RANGES.voltage.initial).toBe(12)
  })

  it('holds two to four resistors', () => {
    expect(RESISTOR_COUNT).toEqual({ min: 2, max: 4 })
    expect(DEFAULT_RESISTANCES).toHaveLength(RESISTOR_COUNT.min)
    expect(DEFAULT_RESISTANCES).toEqual([4, 6])
  })
})
