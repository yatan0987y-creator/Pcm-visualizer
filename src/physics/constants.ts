/**
 * Shared physics constants and the input ranges taken from the PRD (section 5).
 *
 * No formulas live here — these are the numbers the sliders are allowed to
 * produce, so every module clamps to exactly the documented range.
 */

/** A slider/number-field range with the default value it opens on. */
export type InputRange = { min: number; max: number; initial: number }

/**
 * Gravity, in m/s²: one range for every module, so the same slider means the
 * same thing on the projectile, free fall and pendulum screens. It may never
 * reach zero, or trajectories never land (PRD 5).
 */
export const GRAVITY_RANGE: InputRange = { min: 0.1, max: 30, initial: 9.8 }

/** Step of the gravity slider, m/s². */
export const GRAVITY_STEP = 0.1

/** Editable gravity default, m/s². */
export const DEFAULT_GRAVITY = GRAVITY_RANGE.initial

/** Gravity may never reach zero, or trajectories never land (PRD 5). */
export const MIN_GRAVITY = GRAVITY_RANGE.min

export type GravityPreset = { id: string; label: string; g: number }

/** Planet presets for Free Fall; `custom` reuses the editable gravity slider. */
export const GRAVITY_PRESETS: GravityPreset[] = [
  { id: 'earth', label: 'Earth', g: 9.8 },
  { id: 'moon', label: 'Moon', g: 1.62 },
  { id: 'mars', label: 'Mars', g: 3.71 },
  { id: 'jupiter', label: 'Jupiter', g: 24.79 },
]

/** Projectile Motion (5.1). */
export const PROJECTILE_RANGES = {
  speed: { min: 1, max: 100, initial: 20 },
  angle: { min: 0, max: 90, initial: 45 },
  height: { min: 0, max: 50, initial: 0 },
} satisfies Record<string, InputRange>

/** Free Fall (5.2). */
export const FREE_FALL_RANGES = {
  height: { min: 1, max: 500, initial: 45 },
  initialSpeed: { min: 0, max: 50, initial: 0 },
} satisfies Record<string, InputRange>

/** Simple Pendulum (5.3). Mass is included for the display only. */
export const PENDULUM_RANGES = {
  length: { min: 0.1, max: 5, initial: 1 },
  angle: { min: 1, max: 90, initial: 30 },
  // Mass never reaches the period, so 1 kg is only a sensible starting display.
  mass: { min: 0.1, max: 10, initial: 1 },
} satisfies Record<string, InputRange>

/** Series and Parallel Circuits (5.4). */
export const CIRCUIT_RANGES = {
  voltage: { min: 1, max: 24, initial: 12 },
  // Minimum 1 Ω makes a short circuit impossible.
  resistance: { min: 1, max: 100, initial: 4 },
} satisfies Record<string, InputRange>

/** A circuit holds between two and four resistors. */
export const RESISTOR_COUNT = { min: 2, max: 4 } as const

/** Default resistor values for a fresh circuit. */
export const DEFAULT_RESISTANCES = [4, 6] as const
