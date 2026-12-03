/**
 * The four modules of the lab. Order drives the numbered rail (01-04).
 * Module ids double as URL hash slugs, so they must stay lowercase and stable.
 */
export const MODULE_IDS = ['projectile', 'free-fall', 'pendulum', 'circuits'] as const

export type ModuleId = (typeof MODULE_IDS)[number]

/** The app opens on Projectile Motion with a working default example. */
export const DEFAULT_MODULE: ModuleId = 'projectile'

export function isModuleId(value: string): value is ModuleId {
  return (MODULE_IDS as readonly string[]).includes(value)
}

/**
 * Turn a location hash into a module id, or null when it points nowhere.
 * Accepts "#projectile", "#/projectile", "#/projectile?speed=20" and mixed case.
 * Anything after the "?" is the module's own state, not part of the id.
 */
export function moduleFromHash(hash: string): ModuleId | null {
  const slug = hash.trim().replace(/^#\/?/, '').split('?')[0].trim().toLowerCase()
  return isModuleId(slug) ? slug : null
}

/** Resolve a hash to a module, falling back to the default module. */
export function parseHash(hash: string): ModuleId {
  return moduleFromHash(hash) ?? DEFAULT_MODULE
}

/** Canonical hash for a module, e.g. "#/free-fall". */
export function hashForModule(id: ModuleId): string {
  return `#/${id}`
}
