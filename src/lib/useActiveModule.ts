import { useCallback, useEffect, useState } from 'react'
import { DEFAULT_MODULE, hashForModule, moduleFromHash, type ModuleId } from './modules'

type ActiveModuleState = {
  activeModule: ModuleId
  selectModule: (id: ModuleId) => void
}

function readModule(): ModuleId {
  if (typeof window === 'undefined') return DEFAULT_MODULE
  return moduleFromHash(window.location.hash) ?? DEFAULT_MODULE
}

/**
 * The active module lives in the URL hash, so a reload keeps the student on the
 * same experiment and the browser back button walks through visited modules.
 */
export function useActiveModule(): ActiveModuleState {
  const [activeModule, setActiveModule] = useState<ModuleId>(readModule)

  useEffect(() => {
    const sync = () => setActiveModule(readModule())
    window.addEventListener('hashchange', sync)

    // Give the very first load a canonical hash (#/projectile).
    if (moduleFromHash(window.location.hash) === null) {
      window.history.replaceState(null, '', hashForModule(readModule()))
    }

    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const selectModule = useCallback((id: ModuleId) => {
    if (window.location.hash === hashForModule(id)) {
      setActiveModule(id)
      return
    }
    // Writing the hash fires "hashchange", which updates state.
    window.location.hash = hashForModule(id)
  }, [])

  return { activeModule, selectModule }
}
