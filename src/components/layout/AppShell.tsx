import { useEffect } from 'react'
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

  useEffect(() => {
    document.title = en.app.documentTitle(spec.title)
  }, [spec.title])

  return (
    <div className={styles.shell}>
      <Header />
      <div className={styles.workspace}>
        <ModuleNav active={activeModule} onSelect={selectModule} />
        <main className={styles.main} aria-label={en.app.mainLabel}>
          <ActiveModule />
        </main>
      </div>
    </div>
  )
}
