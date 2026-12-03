import { en } from '../../i18n/en'
import { hashForModule, type ModuleId } from '../../lib/modules'
import { MODULE_SPECS } from '../../modules/moduleSpecs'
import styles from './ModuleNav.module.css'

type ModuleNavProps = {
  active: ModuleId
  onSelect: (id: ModuleId) => void
}

/**
 * Numbered module rail on desktop, tab bar below 1100px.
 * Rendered as real links so middle-click and copy-link both work.
 */
export function ModuleNav({ active, onSelect }: ModuleNavProps) {
  return (
    <nav className={styles.nav} aria-label={en.nav.label}>
      <ol className={styles.list}>
        {MODULE_SPECS.map((spec) => {
          const isActive = spec.id === active
          return (
            <li key={spec.id} className={styles.item}>
              <a
                className={isActive ? `${styles.link} ${styles.linkActive}` : styles.link}
                href={hashForModule(spec.id)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(event) => {
                  // Let modified clicks open a new tab; handle plain clicks in-app.
                  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                  event.preventDefault()
                  onSelect(spec.id)
                }}
              >
                <span className={styles.number}>{spec.number}</span>
                <span className={styles.label}>{spec.navLabel}</span>
              </a>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
