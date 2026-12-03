/**
 * Free Fall (PRD 5.2).
 *
 * The positive direction points downward from the drop point, so every value
 * here is positive while the object is in the air.
 */
import { clamp } from '../lib/number'

export type FreeFallInputs = {
  /** Drop height above the ground, m. */
  height: number
  /** Initial downward speed, m/s (0 = simply released). */
  initialSpeed: number
  /** Gravity, m/s², never below 0.1. */
  gravity: number
}

export type FreeFallResult = {
  timeToGround: number
  impactSpeed: number
}

function safe(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

/** Clamp to the slider ranges of PRD 5.2 (height 1–500 m, v0 0–50 m/s). */
export function clampFreeFallInputs(inputs: FreeFallInputs): FreeFallInputs {
  return {
    height: clamp(safe(inputs.height, 45), 1, 500),
    initialSpeed: clamp(safe(inputs.initialSpeed, 0), 0, 50),
    gravity: Math.max(safe(inputs.gravity, 9.8), 0.1),
  }
}

/**
 * T = (-v0 + sqrt(v0² + 2 g h)) / g and v = sqrt(v0² + 2 g h).
 *
 * Both come from v² = v0² + 2 g h, so the impact speed does not depend on how
 * the fall is timed.
 */
export function solveFreeFall(rawInputs: FreeFallInputs): FreeFallResult {
  const { height, initialSpeed, gravity } = clampFreeFallInputs(rawInputs)
  const discriminant = initialSpeed * initialSpeed + 2 * gravity * height
  return {
    timeToGround: (-initialSpeed + Math.sqrt(discriminant)) / gravity,
    impactSpeed: Math.sqrt(discriminant),
  }
}

/** s(t) = v0 t + ½ g t² — distance already fallen at time t. */
export function distanceFallen(t: number, inputs: FreeFallInputs): number {
  const { initialSpeed, gravity } = clampFreeFallInputs(inputs)
  const time = Math.max(safe(t, 0), 0)
  return initialSpeed * time + 0.5 * gravity * time * time
}

/** v(t) = v0 + g t. */
export function speedAt(t: number, inputs: FreeFallInputs): number {
  const { initialSpeed, gravity } = clampFreeFallInputs(inputs)
  return initialSpeed + gravity * Math.max(safe(t, 0), 0)
}

/** Height above the ground at time t, never negative (the ground stops the fall). */
export function heightAt(t: number, inputs: FreeFallInputs): number {
  const { height } = clampFreeFallInputs(inputs)
  return Math.max(height - distanceFallen(t, inputs), 0)
}
