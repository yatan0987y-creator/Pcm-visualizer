import type { PinnedRun } from '../../canvas/projectileScene'
import { Panel } from '../../components/ui/Panel'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import styles from '../moduleStyles.module.css'

const copy = en.modules.projectile

/** The PRD allows three pinned runs so the canvas never turns into spaghetti. */
export const MAX_PINS = 3

type PinPanelProps = {
  pins: PinnedRun[]
  onPin: () => void
  onClear: () => void
  onRemove: (id: string) => void
}

/**
 * Pin run (compare): keep up to three arcs on the canvas while the sliders move,
 * which is how a student sees that 45 degrees wins at h = 0.
 */
export function PinPanel({ pins, onPin, onClear, onRemove }: PinPanelProps) {
  const full = pins.length >= MAX_PINS

  return (
    <Panel label={copy.pins.title}>
      <div className={styles.pinActions}>
        <button type="button" className={styles.pinButton} onClick={onPin} disabled={full}>
          {copy.pins.pin}
        </button>
        {pins.length > 0 ? (
          <button type="button" className={styles.clearButton} onClick={onClear}>
            {copy.pins.clear}
          </button>
        ) : null}
      </div>

      {pins.length === 0 ? (
        <p className={styles.pinEmpty}>{copy.pins.empty}</p>
      ) : (
        <ul className={styles.pinList}>
          {pins.map((pin) => (
            <li key={pin.id} className={styles.pinRow}>
              <span className={styles.pinLabel}>{pin.label}</span>
              <span className={styles.pinValue}>
                {formatNumber(pin.result.range)} {en.units.metre} ·{' '}
                {formatNumber(pin.result.timeOfFlight)} {en.units.second}
              </span>
              <button
                type="button"
                className={styles.pinRemove}
                aria-label={copy.pins.remove(pin.label)}
                onClick={() => onRemove(pin.id)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {full ? <p className={styles.pinEmpty}>{copy.pins.full}</p> : null}
    </Panel>
  )
}
