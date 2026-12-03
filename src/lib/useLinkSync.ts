import { useEffect, useRef } from 'react'
import { hashWithValues, replaceHashWith, type LinkValues } from './moduleLink'
import type { ModuleId } from './modules'

/**
 * Keep the address bar in step with the live inputs, so whatever is on screen is
 * already a link the student could copy. It writes only when a value actually
 * changed (the encoded hash is the dependency) and never adds history entries.
 */
export function useLinkSync(moduleId: ModuleId, values: LinkValues): void {
  const hash = hashWithValues(moduleId, values)
  // An empty seed makes the first render write the canonical hash, so a bare
  // #/projectile turns into the full setup as soon as the module mounts.
  const written = useRef('')

  useEffect(() => {
    if (written.current === hash) return
    written.current = hash
    replaceHashWith(hash)
  }, [hash])
}
