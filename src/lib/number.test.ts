import { describe, expect, it } from 'vitest'
import { clamp, formatNumber, formatWithUnit, NO_VALUE, roundTo } from './number'

describe('clamp', () => {
  it('keeps a value inside the range', () => {
    expect(clamp(45, 0, 90)).toBe(45)
  })

  it('pulls values below the minimum up to the minimum', () => {
    expect(clamp(-12, 1, 100)).toBe(1)
  })

  it('pulls values above the maximum down to the maximum', () => {
    expect(clamp(140, 1, 100)).toBe(100)
  })

  it('falls back to the minimum for NaN or Infinity', () => {
    expect(clamp(Number.NaN, 0.1, 5)).toBe(0.1)
    expect(clamp(Number.POSITIVE_INFINITY, 0.1, 5)).toBe(0.1)
  })

  it('accepts the exact bounds', () => {
    expect(clamp(0, 0, 50)).toBe(0)
    expect(clamp(50, 0, 50)).toBe(50)
  })
})

describe('roundTo', () => {
  it('rounds to two decimals by default', () => {
    expect(roundTo(40.81665)).toBe(40.82)
    expect(roundTo(2.8919)).toBe(2.89)
  })

  it('rounds up at the halfway point', () => {
    expect(roundTo(1.005, 2)).toBe(1.01)
  })

  it('supports other precisions', () => {
    expect(roundTo(2.007, 3)).toBe(2.007)
    expect(roundTo(14.4, 0)).toBe(14)
  })

  it('passes non-finite values through untouched', () => {
    expect(roundTo(Number.NaN)).toBeNaN()
    expect(roundTo(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY)
  })
})

describe('formatNumber', () => {
  it('always shows two decimals', () => {
    expect(formatNumber(20)).toBe('20.00')
    expect(formatNumber(9.8)).toBe('9.80')
    expect(formatNumber(0)).toBe('0.00')
  })

  it('keeps negatives and large values exact', () => {
    expect(formatNumber(-3.456)).toBe('-3.46')
    expect(formatNumber(1234.5)).toBe('1234.50')
  })

  it('never renders NaN or Infinity', () => {
    expect(formatNumber(Number.NaN)).toBe(NO_VALUE)
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe(NO_VALUE)
    expect(formatNumber(Number.NEGATIVE_INFINITY)).toBe(NO_VALUE)
  })

  it('honours a custom precision', () => {
    expect(formatNumber(2.007, 3)).toBe('2.007')
  })
})

describe('formatWithUnit', () => {
  it('appends the unit after the number', () => {
    expect(formatWithUnit(40.82, 'm')).toBe('40.82 m')
    expect(formatWithUnit(5, 'A')).toBe('5.00 A')
  })

  it('still guards against unusable values', () => {
    expect(formatWithUnit(Number.NaN, 'm/s')).toBe(`${NO_VALUE} m/s`)
  })
})
