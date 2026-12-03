import type { ReactNode } from 'react'
import styles from './Panel.module.css'

type PanelProps = {
  /** Small uppercase section label, e.g. "Inputs". */
  label: string
  children: ReactNode
}

/** Flat panel: --panel surface, 1px --line border, 16px padding. No shadows. */
export function Panel({ label, children }: PanelProps) {
  return (
    <section className={styles.panel}>
      <h2 className={styles.label}>{label}</h2>
      {children}
    </section>
  )
}
