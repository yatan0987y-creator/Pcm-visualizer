import { en } from '../i18n/en'
import { MODULE_IDS, type ModuleId } from '../lib/modules'

export type ModuleSpec = {
  id: ModuleId
  /** Rail number, e.g. "01". */
  number: string
  navLabel: string
  title: string
  tagline: string
  /** One experiment worth trying, shown as a nudge under the tagline. */
  insight: string
}

/** Copy for each module, keyed by id, kept in the translations file. */
const COPY: Record<ModuleId, Omit<ModuleSpec, 'id'>> = {
  projectile: en.modules.projectile,
  'free-fall': en.modules['free-fall'],
  pendulum: en.modules.pendulum,
  circuits: en.modules.circuits,
}

/** Rail order comes from MODULE_IDS, so numbering can never drift. */
export const MODULE_SPECS: ModuleSpec[] = MODULE_IDS.map((id) => ({ id, ...COPY[id] }))

const SPEC_BY_ID = new Map<ModuleId, ModuleSpec>(MODULE_SPECS.map((spec) => [spec.id, spec]))

export function findSpec(id: ModuleId): ModuleSpec {
  const spec = SPEC_BY_ID.get(id)
  if (!spec) throw new Error(`No module registered for "${id}"`)
  return spec
}
