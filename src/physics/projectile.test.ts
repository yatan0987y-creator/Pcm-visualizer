import { describe, expect, it } from 'vitest'
import { roundTo } from '../lib/number'
import {
  clampProjectileInputs,
  positionAt,
  resolveVelocity,
  solveProjectile,
  velocityAt,
} from './projectile'

const base = { speed: 20, angleDeg: 45, height: 0, gravity: 9.8 }

describe('solveProjectile', () => {
  it('matches PRD 9 for a 20 m/s launch at 45 degrees from the ground', () => {
    const result = solveProjectile(base)
    expect(roundTo(result.timeOfFlight)).toBe(2.89)
    expect(roundTo(result.maxHeight)).toBe(10.2)
    expect(roundTo(result.range)).toBe(40.82)
    expect(roundTo(result.impactSpeed)).toBe(20)
    // Symmetric flight: the projectile lands at the launch angle.
    expect(roundTo(result.impactAngleDeg)).toBe(45)
  })

  it('matches PRD 9 for 15 m/s at 30 degrees from a 10 m platform', () => {
    const result = solveProjectile({ speed: 15, angleDeg: 30, height: 10, gravity: 9.8 })
    expect(roundTo(result.timeOfFlight)).toBe(2.39)
    expect(roundTo(result.maxHeight)).toBe(12.87)
    expect(roundTo(result.range)).toBe(30.99)
  })

  it('resolves the launch velocity into components', () => {
    const { vx, vy0 } = resolveVelocity(20, 45)
    expect(roundTo(vx)).toBe(14.14)
    expect(roundTo(vy0)).toBe(14.14)
    const vertical = resolveVelocity(20, 90)
    expect(roundTo(vertical.vx)).toBe(0)
    expect(roundTo(vertical.vy0)).toBe(20)
  })

  it('still lands for a horizontal launch from height', () => {
    const result = solveProjectile({ speed: 20, angleDeg: 0, height: 10, gravity: 9.8 })
    expect(result.timeOfFlight).toBeCloseTo(Math.sqrt(20 / 9.8), 6)
    expect(result.maxHeight).toBe(10)
    expect(roundTo(result.range)).toBe(28.57)
  })

  it('gives almost no range for a straight-up launch', () => {
    const result = solveProjectile({ speed: 20, angleDeg: 90, height: 0, gravity: 9.8 })
    expect(result.range).toBeLessThan(1e-9)
    expect(roundTo(result.maxHeight)).toBe(20.41)
    expect(roundTo(result.impactAngleDeg)).toBe(90)
  })

  it('treats v = 0 with h > 0 as a plain drop', () => {
    const result = solveProjectile({ speed: 0, angleDeg: 45, height: 10, gravity: 9.8 })
    expect(roundTo(result.timeOfFlight)).toBe(1.43)
    expect(result.range).toBe(0)
    expect(roundTo(result.impactSpeed)).toBe(14)
    expect(result.maxHeight).toBe(10)
  })

  it('clamps out-of-range and non-finite inputs', () => {
    expect(clampProjectileInputs({ speed: 400, angleDeg: -10, height: 80, gravity: 9.8 })).toEqual({
      speed: 100,
      angleDeg: 0,
      height: 50,
      gravity: 9.8,
    })
    expect(clampProjectileInputs({ speed: Number.NaN, angleDeg: 45, height: 0, gravity: 0 })).toEqual({
      speed: 20,
      angleDeg: 45,
      height: 0,
      gravity: 0.1,
    })
    const result = solveProjectile({ speed: Number.NaN, angleDeg: 45, height: 0, gravity: 9.8 })
    expect(Number.isFinite(result.range)).toBe(true)
  })
})

describe('trajectory', () => {
  it('starts at the launch point and lands at the range', () => {
    const result = solveProjectile(base)
    const start = positionAt(0, base)
    expect(start.x).toBe(0)
    expect(start.y).toBe(0)

    const end = positionAt(result.timeOfFlight, base)
    expect(roundTo(end.x)).toBe(40.82)
    expect(end.y).toBeCloseTo(0, 9)
  })

  it('reaches the quoted apex height at half the flight time', () => {
    const result = solveProjectile(base)
    // With h = 0 the apex sits exactly at T / 2.
    expect(roundTo(positionAt(result.timeOfFlight / 2, base).y)).toBe(10.2)
  })

  it('kills the vertical velocity at the apex and keeps vx constant', () => {
    const result = solveProjectile(base)
    // Floating point leaves ~1e-15 here, so compare against a small tolerance.
    expect(Math.abs(velocityAt(result.timeOfFlight / 2, base).vy)).toBeLessThan(1e-6)
    expect(roundTo(velocityAt(result.timeOfFlight, base).vy)).toBe(-14.14)
    expect(roundTo(velocityAt(0.7, base).vx)).toBe(14.14)
  })
})
