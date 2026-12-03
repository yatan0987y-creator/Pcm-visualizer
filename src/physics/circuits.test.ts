import { describe, expect, it } from 'vitest'
import { roundTo } from '../lib/number'
import {
  clampResistance,
  clampVoltage,
  peakCurrent,
  solveCircuit,
  MIN_RESISTANCE,
} from './circuits'

describe('series circuits', () => {
  it('matches PRD 9 for 4 Ω + 6 Ω on a 12 V battery', () => {
    const result = solveCircuit('series', 12, [4, 6])
    expect(roundTo(result.equivalentResistance)).toBe(10)
    expect(roundTo(result.totalCurrent)).toBe(1.2)
    expect(roundTo(result.resistors[0].voltage)).toBe(4.8)
    expect(roundTo(result.resistors[1].voltage)).toBe(7.2)
    expect(roundTo(result.totalPower)).toBe(14.4)
  })

  it('carries the same current through every resistor', () => {
    const result = solveCircuit('series', 12, [4, 6, 2])
    expect(roundTo(result.equivalentResistance)).toBe(12)
    expect(roundTo(result.totalCurrent)).toBe(1)
    for (const resistor of result.resistors) {
      expect(roundTo(resistor.current)).toBe(1)
    }
  })
})

describe('parallel circuits', () => {
  it('matches PRD 9 for 4 Ω ∥ 6 Ω on a 12 V battery', () => {
    const result = solveCircuit('parallel', 12, [4, 6])
    expect(roundTo(result.equivalentResistance)).toBe(2.4)
    expect(roundTo(result.totalCurrent)).toBe(5)
    expect(roundTo(result.resistors[0].current)).toBe(3)
    expect(roundTo(result.resistors[1].current)).toBe(2)
    expect(roundTo(result.totalPower)).toBe(60)
  })

  it('gives every branch the whole battery voltage', () => {
    const result = solveCircuit('parallel', 12, [4, 6, 12])
    for (const resistor of result.resistors) {
      expect(roundTo(resistor.voltage)).toBe(12)
    }
    expect(roundTo(result.equivalentResistance)).toBe(2)
    expect(roundTo(result.totalCurrent)).toBe(6)
  })
})

describe('power and guards', () => {
  it('balances the per-resistor power against the total in both modes', () => {
    for (const mode of ['series', 'parallel'] as const) {
      const result = solveCircuit(mode, 12, [4, 6, 10])
      const sum = result.resistors.reduce((total, r) => total + r.power, 0)
      expect(sum).toBeCloseTo(result.totalPower, 9)
      expect(roundTo(result.voltage * result.totalCurrent)).toBe(roundTo(result.totalPower))
    }
  })

  it('keeps a 1 Ω floor so a short circuit is impossible', () => {
    expect(clampResistance(0)).toBe(MIN_RESISTANCE)
    expect(clampResistance(-8)).toBe(MIN_RESISTANCE)
    expect(clampResistance(Number.NaN)).toBe(MIN_RESISTANCE)
    expect(roundTo(solveCircuit('series', 12, [0, 0]).equivalentResistance)).toBe(2)
  })

  it('clamps the battery voltage to 1-24 V', () => {
    expect(clampVoltage(0)).toBe(1)
    expect(clampVoltage(99)).toBe(24)
    expect(clampVoltage(Number.NaN)).toBe(12)
  })

  it('reports the largest current in the circuit for the animation', () => {
    expect(roundTo(peakCurrent(solveCircuit('series', 12, [4, 6])))).toBe(1.2)
    expect(roundTo(peakCurrent(solveCircuit('parallel', 12, [4, 6])))).toBe(5)
  })
})
