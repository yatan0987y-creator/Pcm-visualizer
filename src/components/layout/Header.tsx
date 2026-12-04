import { en } from '../../i18n/en'
import { DEFAULT_MODULE, hashForModule } from '../../lib/modules'
import { AboutDialog } from './AboutDialog'
import styles from './Header.module.css'

/**
 * Wordmark plus a small inline mark: a parabola arc that ends in a dot.
 * The link returns to the default module, so the app always has a way home.
 * The tagline is desktop-only; on narrower screens the mark and About button
 * keep the bar from crowding.
 */
export function Header() {
  return (
    <header className={styles.header}>
      <a className={styles.brand} href={hashForModule(DEFAULT_MODULE)}>
        <svg
          className={styles.mark}
          viewBox="0 0 24 24"
          width="22"
          height="22"
          aria-hidden="true"
          focusable="false"
        >
          <path className={styles.markArc} d="M2.5 20C5.6 10.6 8.9 5.5 12 5.5s6.4 5.1 9.5 14.5" />
          <circle className={styles.markDot} cx="21.5" cy="20" r="2" />
        </svg>
        <span>{en.app.name}</span>
      </a>

      <p className={styles.tagline}>{en.app.tagline}</p>

      <div className={styles.tools}>
        <span className={styles.event}>{en.app.event}</span>
        <AboutDialog />
      </div>
    </header>
  )
}
