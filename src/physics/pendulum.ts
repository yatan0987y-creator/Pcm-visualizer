/**
 * Simple Pendulum (PRD 5.3).
 *
 * Two ideas live here:
 *  - closed-form estimates (small-angle period and its large-angle correction),
 *  - an RK4 integration of θ'' = -(g / L) sin θ, which is what the animation
 *    uses. The small-angle approximation is never used for motion.
 */
import { clamp } from '../lib/number'

export const DEG = Math.PI / 180

/** Integration step from the PRD: 1/240 s. */
export const FIXED_STEP = 1 / 240

function safe(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

/** The four inputs of PRD 5.3, in SI units; angles are degrees at the UI edge. */
export type PendulumInputs = {
  length: number
  angleDeg: number
  mass: number
  gravity: number
}

/** Guard every input; the 0.1 floors keep the maths defined. */
export function clampPendulumInputs(inputs: PendulumInputs): PendulumInputs {
  return {
    length: clamp(safe(inputs.length, 1), 0.1, 5),
    angleDeg: clamp(safe(inputs.angleDeg, 30), 1, 90),
    mass: clamp(safe(inputs.mass, 1), 0.1, 10),
    gravity: Math.max(safe(inputs.gravity, 9.8), 0.1),
  }
}

/** T₀ = 2π√(L / g) — valid only for small swings. */
export function smallAnglePeriod(length: number, gravity: number): number {
  const L = clamp(safe(length, 1), 0.1, 5)
  const g = Math.max(safe(gravity, 9.8), 0.1)
  return 2 * Math.PI * Math.sqrt(L / g)
}

/** T ≈ T₀ (1 + θ₀²/16 + 11θ₀⁴/3072), θ₀ in radians. */
export function correctedPeriod(length: number, gravity: number, angleRad: number): number {
  const theta = Math.abs(safe(angleRad, 0))
  const squared = theta * theta
  const t0 = smallAnglePeriod(length, gravity)
  return t0 * (1 + squared / 16 + (11 * squared * squared) / 3072)
}

/** How far the small-angle answer is from the corrected one, in percent. */
export function periodErrorPercent(length: number, gravity: number, angleRad: number): number {
  const t0 = smallAnglePeriod(length, gravity)
  const better = correctedPeriod(length, gravity, angleRad)
  return ((better - t0) / t0) * 100
}

/** v_max = √(2 g L (1 - cos θ₀)) — speed as the bob crosses the bottom. */
export function maxSpeed(length: number, gravity: number, angleRad: number): number {
  const L = clamp(safe(length, 1), 0.1, 5)
  const g = Math.max(safe(gravity, 9.8), 0.1)
  const theta = Math.abs(safe(angleRad, 0))
  return Math.sqrt(Math.max(2 * g * L * (1 - Math.cos(theta)), 0))
}

/** Frequency from a period: f = 1 / T. */
export function frequency(period: number): number {
  return period > 0 ? 1 / period : 0
}

/**
 * Energies with the potential zero at the bottom of the swing:
 * KE = ½ m L² ω², PE = m g L (1 - cos θ).
 */
export function pendulumEnergy(
  theta: number,
  omega: number,
  length: number,
  mass: number,
  gravity: number,
): { kinetic: number; potential: number; total: number } {
  const L = clamp(safe(length, 1), 0.1, 5)
  const m = clamp(safe(mass, 1), 0.1, 10)
  const g = Math.max(safe(gravity, 9.8), 0.1)
  const kinetic = 0.5 * m * L * L * omega * omega
  const potential = m * g * L * (1 - Math.cos(theta))
  return { kinetic, potential, total: kinetic + potential }
}

/** Angular acceleration θ'' = -(g / L) sin θ. */
export function angularAcceleration(theta: number, length: number, gravity: number): number {
  const L = clamp(safe(length, 1), 0.1, 5)
  const g = Math.max(safe(gravity, 9.8), 0.1)
  return -(g / L) * Math.sin(theta)
}


/** One classical Runge–Kutta step of the pendulum, fixed size h. */
function rk4Step(
  theta: number,
  omega: number,
  h: number,
  length: number,
  gravity: number,
): { theta: number; omega: number } {
  const a = (t: number) => angularAcceleration(t, length, gravity)
  const k1Theta = omega
  const k1Omega = a(theta)
  const k2Theta = omega + (h / 2) * k1Omega
  const k2Omega = a(theta + (h / 2) * k1Theta)
  const k3Theta = omega + (h / 2) * k2Omega
  const k3Omega = a(theta + (h / 2) * k2Theta)
  const k4Theta = omega + h * k3Omega
  const k4Omega = a(theta + h * k3Theta)

  return {
    theta: theta + (h / 6) * (k1Theta + 2 * k2Theta + 2 * k3Theta + k4Theta),
    omega: omega + (h / 6) * (k1Omega + 2 * k2Omega + 2 * k3Omega + k4Omega),
  }
}

/** Motion state plus the leftover time that has not filled a whole fixed step. */
export type PendulumMotion = {
  theta: number
  omega: number
  carry: number
}

/** One frame may never integrate more than a second of motion, whatever it is told. */
export const MAX_STEPS_PER_CALL = 240

/** Released from rest at the requested angle. */
export function createPendulumMotion(angleRad: number): PendulumMotion {
  return { theta: safe(angleRad, 0), omega: 0, carry: 0 }
}

/**
 * Advance the simulation by `deltaSeconds` using whole fixed steps of 1/240 s.
 * The remainder is carried into the next call, so the animation stays smooth
 * without ever changing the integration step.
 *
 * The step count is capped and a nonsense step size falls back to the PRD value,
 * so no caller can turn this into an unbounded loop that freezes the tab.
 */
export function advancePendulumMotion(
  motion: PendulumMotion,
  length: number,
  gravity: number,
  deltaSeconds: number,
  step: number = FIXED_STEP,
): PendulumMotion {
  const size = step > 0 && Number.isFinite(step) ? step : FIXED_STEP
  const total = Math.max(safe(deltaSeconds, 0), 0) + Math.max(safe(motion.carry, 0), 0)
  const wanted = Math.floor(total / size)
  const steps = Math.min(wanted, MAX_STEPS_PER_CALL)
  let theta = motion.theta
  let omega = motion.omega
  for (let i = 0; i < steps; i += 1) {
    const next = rk4Step(theta, omega, size, length, gravity)
    theta = next.theta
    omega = next.omega
  }
  // Excess time past the cap is dropped, not banked, or the swing would spend
  // the next frames catching up on a step it can never finish.
  return { theta, omega, carry: wanted > steps ? 0 : total - steps * size }
}

/**
 * Measure the real (large-amplitude) period by timing two downward crossings
 * of θ = 0. The tests use this to prove the RK4 motion matches the PRD value.
 */
export function measurePeriod(
  angleRad: number,
  length: number,
  gravity: number,
  step: number = FIXED_STEP,
): number {
  let theta = Math.abs(safe(angleRad, 0))
  let omega = 0
  let time = 0
  let crossings = 0
  let firstCrossing = 0
  const maxIterations = Math.ceil((20 * smallAnglePeriod(length, gravity)) / step)

  for (let i = 0; i < maxIterations; i += 1) {
    const next = rk4Step(theta, omega, step, length, gravity)
    if (theta > 0 && next.theta <= 0) {
      // Linear interpolation puts the crossing inside the step.
      const fraction = theta / (theta - next.theta)
      const crossingTime = time + fraction * step
      if (crossings === 0) {
        firstCrossing = crossingTime
        crossings = 1
      } else {
        return crossingTime - firstCrossing
      }
    }
    theta = next.theta
    omega = next.omega
    time += step
  }

  return 0
}
