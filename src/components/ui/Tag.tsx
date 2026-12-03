import type { ReactNode } from 'react'
import styles from './Tag.module.css'

/** Small status pill. 999px radius is reserved for tags like this one. */
export function Tag({ children }: { children: ReactNode }) {
  return <span className={styles.tag}>{children}</span>
}
