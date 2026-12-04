/**
 * Frame timing for every simulation.
 *
 * Two failure modes are handled here, once, instead of in each module:
 *  - a tab that was hidden must not teleport the simulation (the step is
 *    capped), and
 *  - a broken clock or a junk speed must never push NaN into React state.
 */

/** Longest step any simulation will take, in seconds of real time. */
export const MAX_STEP_SECONDS = 0.05

/**
 * Seconds of simulated time for one frame.
 *
 * `previousMs` of 0 means "there was no earlier frame", which is how the loop
 * marks its first tick: the first frame advances nothing.
 */
export function stepSeconds(previousMs: number, nowMs: number, speed: number): number {
  if (previousMs === 0) return 0
  if (!Number.isFinite(previousMs) || !Number.isFinite(nowMs)) return 0

  const elapsed = (nowMs - previousMs) / 1000
  // A clock that jumped backwards is not a simulation instruction.
  if (!(elapsed > 0)) return 0

  const rate = Number.isFinite(speed) ? Math.max(speed, 0) : 1
  return Math.min(elapsed, MAX_STEP_SECONDS) * rate
}
