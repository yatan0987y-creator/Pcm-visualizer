/**
 * Deep links: the hash carries the active module plus that module's inputs, so
 * one student can hand another an exact setup.
 *
 * Everything here parses defensively. A link that is truncated, misspelled or
 * out of range falls back to the module default or is clamped by the module
 * itself, so no hash can produce NaN, Infinity or a thrown error (PRD 6).
 */
import { hashForModule, type ModuleId } from './modules'

/** One hash entry: slider values are numbers, mode switches are strings. */
export type LinkValues = Record<string, string | number>

/** Everything after the "?" in a hash; malformed pairs are skipped. */
export function valuesFromHash(hash: string): Record<string, string> {
  const values: Record<string, string> = {}
  try {
    new URLSearchParams(hash.split('?')[1] ?? '').forEach((value, key) => {
      values[key] = value
    })
  } catch {
    // A half-written query string must never break the page.
  }
  return values
}

/**
 * The values of the hash the browser is showing right now, or an empty set
 * during server-side rendering and in unit tests. Modules seed their sliders
 * from this, so the `window` guard lives here once instead of four times.
 */
export function currentHashValues(): Record<string, string> {
  if (typeof window === 'undefined') return {}
  return valuesFromHash(window.location.hash)
}

/** A finite number from the hash, or `fallback` when it is missing or junk. */
export function numberFrom(
  values: Record<string, string>,
  key: string,
  fallback: number,
): number {
  const raw = values[key]
  if (raw === undefined || raw.trim() === '') return fallback
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : fallback
}

/** One value out of a small allowed set, or `fallback` when it is not on it. */
export function choiceFrom<T extends string>(
  values: Record<string, string>,
  key: string,
  allowed: readonly T[],
  fallback: T,
): T {
  const raw = values[key]
  return allowed.find((option) => option === raw) ?? fallback
}

/** "#/projectile?speed=20&angle=45": the canonical form of one setup. */
export function hashWithValues(moduleId: ModuleId, values: LinkValues): string {
  const query = Object.entries(values)
    .filter(([, value]) => (typeof value === 'number' ? Number.isFinite(value) : value !== ''))
    .map(([key, value]) => `${key}=${String(value)}`)
    .join('&')
  const base = hashForModule(moduleId)
  return query === '' ? base : `${base}?${query}`
}

/** Absolute URL for the current setup, ready for the clipboard. */
export function linkFor(moduleId: ModuleId, values: LinkValues): string {
  const hash = hashWithValues(moduleId, values)
  if (typeof window === 'undefined') return hash
  const { origin, pathname, search } = window.location
  return `${origin}${pathname}${search}${hash}`
}

/** Write a hash without a history entry and without firing "hashchange". */
export function replaceHashWith(hash: string): void {
  if (typeof window === 'undefined' || window.location.hash === hash) return
  // replaceState keeps Back for real navigation between modules, and because it
  // fires no event it cannot echo back into the module that just wrote it.
  window.history.replaceState(null, '', hash)
}
