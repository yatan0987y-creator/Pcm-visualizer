import { formatNumber } from '../../lib/number'
import { useAnimatedNumber } from '../../lib/useAnimatedNumber'
import styles from './ResultsList.module.css'

export type ResultItem = {
  label: string
  /** Symbol from the module's legend, e.g. "T" for time of flight. */
  symbol?: string
  /** Numeric value; formatted to two decimals as the PRD requires. */
  value: number
  unit: string
  /** One line explaining what the number means. */
  hint?: string
  /** Highlight the headline result of the module. */
  emphasis?: boolean
}

type ResultValueProps = {
  item: ResultItem
}

/**
 * One value, eased towards its target. The easing is hidden from assistive
 * tech (`aria-hidden`), which hears only the settled number through the
 * accessible name, so a moving slider reads out once, not once per frame.
 */
function ResultValue({ item }: ResultValueProps) {
  const shown = useAnimatedNumber(item.value)
  return (
    <dd
      className={item.emphasis ? `${styles.value} ${styles.emphasis}` : styles.value}
      aria-label={`${item.label}: ${formatNumber(item.value)} ${item.unit}`}
    >
      <span className={styles.number} aria-hidden="true">
        {formatNumber(shown)}
      </span>
      <span className={styles.unit}>{item.unit}</span>
    </dd>
  )
}

type ResultsListProps = {
  items: ResultItem[]
  /**
   * Announce value changes to a screen reader (PRD 6). Modules switch this off
   * while their animation is running, so the region only speaks on the changes
   * a student actually triggered.
   */
  live?: boolean
}

/** Live results: every value appears with its unit, always two decimals. */
export function ResultsList({ items, live = true }: ResultsListProps) {
  return (
    <dl className={styles.list} aria-live={live ? 'polite' : 'off'}>
      {items.map((item) => (
        <div key={item.label} className={styles.row}>
          <dt className={styles.term}>
            <span className={styles.label}>
              {item.symbol ? <span className={styles.symbol}>{item.symbol}</span> : null}
              {item.label}
            </span>
            {item.hint ? <span className={styles.hint}>{item.hint}</span> : null}
          </dt>
          <ResultValue item={item} />
        </div>
      ))}
    </dl>
  )
}
