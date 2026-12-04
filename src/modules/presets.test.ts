import { describe, expect, it } from 'vitest'
import {
  CIRCUIT_RANGES,
  FREE_FALL_RANGES,
  GRAVITY_PRESETS,
  GRAVITY_RANGE,
  PENDULUM_RANGES,
  PROJECTILE_RANGES,
  RESISTOR_COUNT,
} from '../physics/constants'
import { clampFreeFallInputs } from '../physics/freefall'
import {
  CIRCUIT_EXAMPLES,
  FREE_FALL_EXAMPLES,
  PENDULUM_EXAMPLES,
  PROJECTILE_EXAMPLES,
} from './presets'

/**
 * An example chip must land inside the slider range it fills, or the student
 * would click "20 m/s" and watch the slider settle somewhere else.
 */
function expectInRange(
  value: number | undefined,
  range: { min: number; max: number },
  name: string,
): void {
  expect(typeof value, `${name} must be a number`).toBe('number')
  const given = value ?? Number.NaN
  expect(given, `${name} = ${given}`).toBeGreaterThanOrEqual(range.min)
  expect(given, `${name} = ${given}`).toBeLessThanOrEqual(range.max)
}

/** Labels and the value line are rendered, so they may never come out empty. */
function expectLabelled(list: { id: string; label: string; detail: string }[]): void {
  const ids = list.map((example) => example.id)
  expect(ids).toHaveLength(3)
  expect(new Set(ids).size).toBe(ids.length)
  for (const example of list) {
    expect(example.label.length, example.id).toBeGreaterThan(0)
    expect(example.detail.length, example.id).toBeGreaterThan(0)
  }
}

describe('projectile example presets', () => {
  it('keeps all three launches inside the PRD 5.1 ranges', () => {
    for (const { id, values } of PROJECTILE_EXAMPLES) {
      expectInRange(values.speed, PROJECTILE_RANGES.speed, `${id} speed`)
      expectInRange(values.angleDeg, PROJECTILE_RANGES.angle, `${id} angle`)
      expectInRange(values.height, PROJECTILE_RANGES.height, `${id} height`)
    }
  })

  it('leaves gravity alone, so the student keeps their own planet', () => {
    for (const { values } of PROJECTILE_EXAMPLES) expect(values.gravity).toBeUndefined()
  })

  it('labels every chip', () => expectLabelled(PROJECTILE_EXAMPLES))
})

describe('free fall example presets', () => {
  it('survives the free-fall clamp untouched', () => {
    for (const { id, values } of FREE_FALL_EXAMPLES) {
      expect(clampFreeFallInputs(values), id).toEqual(values)
    }
  })

  it('stays inside the PRD 5.2 ranges and the shared gravity range', () => {
    for (const { id, values } of FREE_FALL_EXAMPLES) {
      expectInRange(values.height, FREE_FALL_RANGES.height, `${id} height`)
      expectInRange(values.initialSpeed, FREE_FALL_RANGES.initialSpeed, `${id} v0`)
      expectInRange(values.gravity, GRAVITY_RANGE, `${id} gravity`)
    }
  })

  it('drops the same 45 m on Earth and on the Moon', () => {
    const earth = GRAVITY_PRESETS.find((preset) => preset.id === 'earth')
    const moon = GRAVITY_PRESETS.find((preset) => preset.id === 'moon')
    const drop = FREE_FALL_EXAMPLES.find((example) => example.id === 'drop')
    const lunar = FREE_FALL_EXAMPLES.find((example) => example.id === 'moon')
    expect(drop?.values.gravity).toBe(earth?.g)
    expect(lunar?.values.gravity).toBe(moon?.g)
    // Same height and start, different gravity: only the clock changes.
    expect(lunar?.values.height).toBe(drop?.values.height)
    expect(lunar?.values.initialSpeed).toBe(drop?.values.initialSpeed)
  })

  it('labels every chip', () => expectLabelled(FREE_FALL_EXAMPLES))
})

describe('pendulum example presets', () => {
  it('keeps length and angle inside the PRD 5.3 ranges', () => {
    for (const { id, values } of PENDULUM_EXAMPLES) {
      expectInRange(values.length, PENDULUM_RANGES.length, `${id} length`)
      expectInRange(values.angleDeg, PENDULUM_RANGES.angle, `${id} angle`)
    }
  })

  it('never touches the mass, because the period ignores it', () => {
    for (const { values } of PENDULUM_EXAMPLES) expect(values.mass).toBeUndefined()
  })

  it('labels every chip', () => expectLabelled(PENDULUM_EXAMPLES))
})

describe('circuit example presets', () => {
  it('loads a legal board: 1 V to 24 V and two to four resistors of 1 to 100 ohms', () => {
    for (const example of CIRCUIT_EXAMPLES) {
      expectInRange(example.voltage, CIRCUIT_RANGES.voltage, `${example.id} voltage`)
      expect(example.resistances.length, example.id).toBeGreaterThanOrEqual(RESISTOR_COUNT.min)
      expect(example.resistances.length, example.id).toBeLessThanOrEqual(RESISTOR_COUNT.max)
      for (const resistance of example.resistances) {
        expectInRange(resistance, CIRCUIT_RANGES.resistance, `${example.id} resistance`)
      }
    }
  })

  it('keeps the three-resistor example parallel and equal', () => {
    const three = CIRCUIT_EXAMPLES.find((example) => example.id === 'threeParallel')
    expect(three?.mode).toBe('parallel')
    expect(three?.resistances).toEqual([10, 10, 10])
  })

  it('labels every chip', () => expectLabelled(CIRCUIT_EXAMPLES))
})

describe('preset shape', () => {
  it('carries input values only, never a hard-coded answer', () => {
    const allowed = ['detail', 'id', 'label', 'mode', 'resistances', 'values', 'voltage']
    const lists = [PROJECTILE_EXAMPLES, FREE_FALL_EXAMPLES, PENDULUM_EXAMPLES, CIRCUIT_EXAMPLES]
    for (const list of lists) {
      for (const example of list) {
        for (const key of Object.keys(example)) expect(allowed, key).toContain(key)
      }
    }
  })
})
