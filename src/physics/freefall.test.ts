import { describe, expect, it } from 'vitest'
import { roundTo } from '../lib/number'
import {
  clampFreeFallInputs,
  distanceFallen,
  heightAt,
  solveFreeFall,
  speedAt,
} from './freefall'

const earth = { height: 45, initialSpeed: 0, gravity: 9.8 }
const moon = { height: 45, initialSpeed: 0, gravity: 1.62 }

describe('solveFreeFall', () => {
  it('matches PRD 9 for a 45 m drop on Earth', () => {
    const result = solveFreeFall(earth)
    expect(roundTo(result.timeToGround)).toBe(3.03)
    expect(roundTo(result.impactSpeed)).toBe(29.7)
  })

  it('matches PRD 9 for the same drop on the Moon', () => {
    const result = solveFreeFall(moon)
    expect(roundTo(result.timeToGround)).toBe(7.45)
    expect(roundTo(result.impactSpeed)).toBe(12.07)
  })

  it('counts an initial downward speed', () => {
    const result = solveFreeFall({ height: 45, initialSpeed: 20, gravity: 9.8 })
    // v = sqrt(20² + 2 · 9.8 · 45) = 35.81 m/s
    expect(roundTo(result.impactSpeed)).toBe(35.81)
    expect(result.timeToGround).toBeCloseTo((result.impactSpeed - 20) / 9.8, 9)
    expect(result.timeToGround).toBeLessThan(solveFreeFall(earth).timeToGround)
  })

  it('clamps height, speed and gravity, and never returns NaN', () => {
    expect(clampFreeFallInputs({ height: 0, initialSpeed: -5, gravity: 0 })).toEqual({
      height: 1,
      initialSpeed: 0,
      gravity: 0.1,
    })
    expect(clampFreeFallInputs({ height: 900, initialSpeed: 80, gravity: 9.8 })).toEqual({
      height: 500,
      initialSpeed: 50,
      gravity: 9.8,
    })
    const result = solveFreeFall({ height: Number.NaN, initialSpeed: Number.NaN, gravity: 9.8 })
    expect(Number.isFinite(result.timeToGround)).toBe(true)
    expect(Number.isFinite(result.impactSpeed)).toBe(true)
  })
})

describe('falling motion', () => {
  it('lands on the ground exactly at the quoted time', () => {
    const result = solveFreeFall(earth)
    expect(roundTo(distanceFallen(result.timeToGround, earth), 6)).toBe(45)
    expect(roundTo(speedAt(result.timeToGround, earth), 6)).toBe(roundTo(result.impactSpeed, 6))
    expect(heightAt(result.timeToGround, earth)).toBeCloseTo(0, 6)
  })

  it('starts at the drop height and speeds up in equal time steps', () => {
    expect(heightAt(0, earth)).toBe(45)
    // s(t) = ½ g t², so the first second covers 4.9 m and the second 14.7 m.
    expect(roundTo(distanceFallen(1, earth))).toBe(4.9)
    expect(roundTo(distanceFallen(2, earth) - distanceFallen(1, earth))).toBe(14.7)
  })

  it('never reports a negative height', () => {
    expect(heightAt(99, earth)).toBe(0)
  })
})
