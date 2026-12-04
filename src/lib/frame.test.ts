import { describe, expect, it } from 'vitest'
import { MAX_STEP_SECONDS, stepSeconds } from './frame'

describe('stepSeconds', () => {
  it('advances nothing on the first frame', () => {
    expect(stepSeconds(0, 1234, 1)).toBe(0)
  })

  it('converts a normal frame gap to seconds', () => {
    expect(stepSeconds(1000, 1016, 1)).toBeCloseTo(0.016, 10)
  })

  it('caps a long gap so a hidden tab cannot teleport the simulation', () => {
    // 8 seconds in the background would fly the projectile clean off the canvas.
    expect(stepSeconds(1000, 9000, 1)).toBe(MAX_STEP_SECONDS)
  })

  it('scales with the playback speed', () => {
    expect(stepSeconds(1000, 1016, 2)).toBeCloseTo(0.032, 10)
    expect(stepSeconds(1000, 1016, 0.25)).toBeCloseTo(0.004, 10)
  })

  it('caps after the speed is applied, not before', () => {
    expect(stepSeconds(1000, 9000, 2)).toBeCloseTo(MAX_STEP_SECONDS * 2, 10)
  })

  it('treats a stalled or backwards clock as no time at all', () => {
    expect(stepSeconds(1000, 1000, 1)).toBe(0)
    expect(stepSeconds(1000, 400, 1)).toBe(0)
  })

  it('never returns NaN or Infinity', () => {
    expect(stepSeconds(Number.NaN, 1016, 1)).toBe(0)
    expect(stepSeconds(1000, Number.NaN, 1)).toBe(0)
    expect(stepSeconds(1000, Number.POSITIVE_INFINITY, 1)).toBe(0)
    // A junk speed falls back to real time instead of poisoning the state.
    expect(stepSeconds(1000, 1016, Number.NaN)).toBeCloseTo(0.016, 10)
    expect(stepSeconds(1000, 1016, Number.POSITIVE_INFINITY)).toBeCloseTo(0.016, 10)
  })

  it('freezes the simulation at a zero or negative speed', () => {
    expect(stepSeconds(1000, 1016, 0)).toBe(0)
    expect(stepSeconds(1000, 1016, -1)).toBe(0)
  })
})
