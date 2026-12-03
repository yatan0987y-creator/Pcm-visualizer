import { clamp, roundTo } from '../lib/number'

/** Inputs for a launch, in SI units; angles are degrees at the UI boundary. */
export type ProjectileInputs = {
  /** Initial speed, m/s. 0 is allowed so the plain-drop edge case works. */
  speed: number
  /** Launch angle above the horizontal, degrees. */
  angleDeg: number
  /** Launch height above the ground, m. */
  height: number
  /** Gravity, m/s², never below 0.1. */
  gravity: number
}

/** Everything the results panel and the scene need, all derived from the formulas. */
export type ProjectileResult = {
  /** Horizontal velocity, constant for the whole flight, m/s. */
  vx: number
  /** Initial vertical velocity, m/s. */
  vy0: number
  timeOfFlight: number
  maxHeight: number
  range: number
  impactSpeed: number
  /** Angle below the horizontal at impact, degrees. */
  impactAngleDeg: number
}

const DEG = Math.PI / 180

/** Guard a single value against NaN / Infinity without changing real inputs. */
function safe(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback
}

/**
 * Clamp to the documented range (PRD 5.1). Speed keeps a 0 floor so that
 * v = 0 with h > 0 is a plain drop rather than an error.
 */
export function clampProjectileInputs(inputs: ProjectileInputs): ProjectileInputs {
  return {
    speed: clamp(safe(inputs.speed, 20), 0, 100),
    angleDeg: clamp(safe(inputs.angleDeg, 45), 0, 90),
    height: clamp(safe(inputs.height, 0), 0, 50),
    gravity: Math.max(safe(inputs.gravity, 9.8), 0.1),
  }
}

/** Resolve the launch velocity: vx = v cos θ, vy0 = v sin θ. */
export function resolveVelocity(speed: number, angleDeg: number): { vx: number; vy0: number } {
  const theta = angleDeg * DEG
  return { vx: speed * Math.cos(theta), vy0: speed * Math.sin(theta) }
}

/**
 * Solve the flight once.
 *
 * T = (vy0 + sqrt(vy0² + 2 g h)) / g is the positive root of y(T) = 0,
 * H = h + vy0² / (2 g), R = vx T, and the impact velocity is vy_f = vy0 - g T.
 */
export function solveProjectile(rawInputs: ProjectileInputs): ProjectileResult {
  const { speed, angleDeg, height, gravity } = clampProjectileInputs(rawInputs)
  const { vx, vy0 } = resolveVelocity(speed, angleDeg)

  const timeOfFlight = (vy0 + Math.sqrt(vy0 * vy0 + 2 * gravity * height)) / gravity
  const maxHeight = height + (vy0 * vy0) / (2 * gravity)
  const range = vx * timeOfFlight
  const vyImpact = vy0 - gravity * timeOfFlight
  const impactSpeed = Math.sqrt(vx * vx + vyImpact * vyImpact)
  // A straight-up launch has no horizontal velocity, so the impact is vertical.
  const impactAngleDeg = vx === 0 ? 90 : Math.atan(Math.abs(vyImpact) / vx) / DEG

  return { vx, vy0, timeOfFlight, maxHeight, range, impactSpeed, impactAngleDeg }
}

/** x(t) = vx t, y(t) = h + vy0 t - ½ g t². */
export function positionAt(t: number, inputs: ProjectileInputs): { x: number; y: number } {
  const { speed, angleDeg, height, gravity } = clampProjectileInputs(inputs)
  const { vx, vy0 } = resolveVelocity(speed, angleDeg)
  const time = Math.max(safe(t, 0), 0)
  return {
    x: vx * time,
    y: height + vy0 * time - 0.5 * gravity * time * time,
  }
}

/** Velocity components at time t: vx stays constant, vy = vy0 - g t. */
export function velocityAt(t: number, inputs: ProjectileInputs): { vx: number; vy: number } {
  const { speed, angleDeg, gravity } = clampProjectileInputs(inputs)
  const { vx, vy0 } = resolveVelocity(speed, angleDeg)
  const time = Math.max(safe(t, 0), 0)
  return { vx, vy: vy0 - gravity * time }
}

/** Challenge target (PRD 5.1): 15 to 60 m away, on the ground. */
export const TARGET_DISTANCE = { min: 15, max: 60 } as const

/** Half-width of the target ring, m. It sits on the ground, so it is a length. */
export const TARGET_RADIUS = 1.5

export type TargetVerdict = {
  /** True when the landing point falls inside the target ring. */
  hit: boolean
  /** Distance between the landing point and the target centre, m. */
  error: number
  /** True when the shot landed short of the centre (it did not reach it). */
  short: boolean
}

/**
 * Draw a fresh target distance. `random` is injectable so the tests can pin the
 * value instead of hoping for a particular roll.
 */
export function randomTarget(random: () => number = Math.random): number {
  const roll = clamp(safe(random(), 0.5), 0, 1)
  const span = TARGET_DISTANCE.max - TARGET_DISTANCE.min
  return roundTo(TARGET_DISTANCE.min + roll * span, 1)
}

/**
 * Judge one shot. The projectile lands at x = range (the same R the results
 * panel shows) and the target centre sits at x = distance, so the shot is a hit
 * when the two are within one radius of each other.
 */
export function judgeShot(
  range: number,
  distance: number,
  radius: number = TARGET_RADIUS,
): TargetVerdict {
  const landing = safe(range, 0)
  const target = safe(distance, TARGET_DISTANCE.min)
  const error = Math.abs(landing - target)
  return { hit: error <= Math.max(safe(radius, TARGET_RADIUS), 0), error, short: landing < target }
}
