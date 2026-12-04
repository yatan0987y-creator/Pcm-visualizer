import { describe, expect, it } from 'vitest'
import { roundTo } from '../lib/number'
import {
  DEG,
  FIXED_STEP,
  advancePendulumMotion,
  correctedPeriod,
  createPendulumMotion,
  frequency,
  maxSpeed,
  measurePeriod,
  pendulumEnergy,
  periodErrorPercent,
  smallAnglePeriod,
  type PendulumMotion,
} from './pendulum'

const L = 1
const g = 9.8

describe('period estimates', () => {
  it('gives the PRD small-angle period for L = 1 m on Earth', () => {
    expect(roundTo(smallAnglePeriod(L, g), 3)).toBe(2.007)
  })

  it('corrects the period for a 60 degree release', () => {
    const better = correctedPeriod(L, g, 60 * DEG)
    expect(roundTo(better, 3)).toBe(2.153)
    expect(better).toBeGreaterThan(smallAnglePeriod(L, g))
  })

  it('reports the small-angle error as a percentage that grows with the angle', () => {
    const small = periodErrorPercent(L, g, 5 * DEG)
    const large = periodErrorPercent(L, g, 60 * DEG)
    expect(small).toBeGreaterThan(0)
    expect(roundTo(large, 2)).toBe(7.28)
    expect(large).toBeGreaterThan(small)
  })

  it('converts a period into a frequency', () => {
    expect(roundTo(frequency(smallAnglePeriod(L, g)), 3)).toBe(0.498)
    expect(frequency(0)).toBe(0)
  })
})

describe('RK4 motion', () => {
  it('reproduces the simulated period for a 60 degree release', () => {
    // PRD 9: simulated period ≈ 2.154 s, tolerance 0.01 s.
    expect(measurePeriod(60 * DEG, L, g)).toBeCloseTo(2.154, 2)
  })

  it('agrees with the corrected formula across the useful angle range', () => {
    // The θ⁴ series is the PRD estimate; past ~75° it drifts from the true
    // elliptic-integral period, so the check stops there.
    for (const degrees of [5, 15, 30, 45, 60, 75]) {
      const measured = measurePeriod(degrees * DEG, L, g)
      expect(measured).toBeCloseTo(correctedPeriod(L, g, degrees * DEG), 2)
    }
  })

  it('gives the PRD maximum speed at the bottom', () => {
    expect(roundTo(maxSpeed(L, g, 30 * DEG))).toBe(1.62)
  })

  it('keeps total energy constant within 0.1 % over ten periods', () => {
    const mass = 1
    const theta0 = 60 * DEG
    const period = measurePeriod(theta0, L, g)
    const steps = Math.round((10 * period) / FIXED_STEP)
    const energyOf = (motion: PendulumMotion) =>
      pendulumEnergy(motion.theta, motion.omega, L, mass, g).total

    let motion = createPendulumMotion(theta0)
    const initial = energyOf(motion)
    let min = initial
    let max = initial

    for (let i = 0; i < steps; i += 1) {
      motion = advancePendulumMotion(motion, L, g, FIXED_STEP, FIXED_STEP)
      const energy = energyOf(motion)
      min = Math.min(min, energy)
      max = Math.max(max, energy)
    }

    expect(initial).toBeGreaterThan(0)
    expect((max - min) / initial).toBeLessThan(0.001)
  })

  it('ignores mass: only the energy scale changes', () => {
    const theta0 = 30 * DEG
    const motion = advancePendulumMotion(createPendulumMotion(theta0), L, g, 0.5)
    const light = pendulumEnergy(motion.theta, motion.omega, L, 0.1, g)
    const heavy = pendulumEnergy(motion.theta, motion.omega, L, 10, g)
    // 10 kg is 100x 0.1 kg, so both energies scale by exactly 100.
    expect(heavy.kinetic / light.kinetic).toBeCloseTo(100, 9)
    expect(heavy.potential / light.potential).toBeCloseTo(100, 9)
  })

  it('caps a runaway step instead of freezing the tab', () => {
    // A minute of backlog would be 14 400 steps; the cap keeps it bounded.
    const motion = advancePendulumMotion(createPendulumMotion(30 * DEG), L, g, 60)
    expect(Number.isFinite(motion.theta)).toBe(true)
    expect(Number.isFinite(motion.omega)).toBe(true)
    expect(motion.carry).toBe(0)
  })

  it('survives a nonsense step size and a junk carry', () => {
    const start = createPendulumMotion(30 * DEG)
    for (const step of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const motion = advancePendulumMotion(start, L, g, FIXED_STEP, step)
      expect(Number.isFinite(motion.theta)).toBe(true)
      expect(Number.isFinite(motion.omega)).toBe(true)
    }
    const junk = advancePendulumMotion({ theta: 0.5, omega: 0, carry: Number.NaN }, L, g, FIXED_STEP)
    expect(Number.isFinite(junk.theta)).toBe(true)
  })

  it('banks the leftover time between frames', () => {
    const motion = advancePendulumMotion(createPendulumMotion(30 * DEG), L, g, FIXED_STEP / 3)
    expect(motion.carry).toBeCloseTo(FIXED_STEP / 3, 12)
  })
})
