import { useEffect, useRef } from 'react'
import { en } from '../../i18n/en'
import { useActiveModule } from '../../lib/useActiveModule'
import { findSpec } from '../../modules/moduleSpecs'
import { MODULE_COMPONENTS } from '../../modules/registry'
import { Header } from './Header'
import { ModuleNav } from './ModuleNav'
import styles from './AppShell.module.css'

/**
 * App frame: header across the top, module rail on the left, active module in
 * the middle. The module itself owns the canvas + side panel split.
 */
export function AppShell() {
  const { activeModule, selectModule } = useActiveModule()
  const spec = findSpec(activeModule)
  const ActiveModule = MODULE_COMPONENTS[activeModule]
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    document.title = en.app.documentTitle(spec.title)
  }, [spec.title])

  return (
    <div className={styles.shell}>
      {/*
       * First in the tab order, so a keyboard user skips the header and rail.
       * It moves focus by hand rather than following a "#main" fragment: the
       * hash is this app's router, and a fragment would switch modules.
       */}
      <a
        className={styles.skip}
        href="#main"
        onClick={(event) => {
          event.preventDefault()
          mainRef.current?.focus()
        }}
      >
        {en.app.skipToContent}
      </a>
      <Header />
      <div className={styles.workspace}>
        <ModuleNav active={activeModule} onSelect={selectModule} />
        <main
          id="main"
          ref={mainRef}
          className={styles.main}
          tabIndex={-1}
          aria-label={en.app.mainLabel}
        >
          <ActiveModule />
        </main>
      </div>
    </div>
  )
}
