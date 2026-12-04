import { en } from '../../i18n/en'
import styles from './PresetRow.module.css'

/** One example setup: an id, the words on the button and the values it loads. */
export type PresetItem = {
  id: string
  label: string
  /** The values the chip loads, e.g. "20 m/s · 45° · 0 m". */
  detail: string
}

type PresetRowProps<T extends PresetItem> = {
  items: T[]
  onSelect: (item: T) => void
}

/**
 * "Try an example": three ready-made setups at the top of the inputs panel.
 *
 * A preset only loads input values — every result, graph and worked-solution
 * step is still solved from the physics functions, so no answer is stored here.
 * Because the modules mirror their inputs into the URL, a preset also updates
 * the shareable hash exactly like a slider drag does.
 */
export function PresetRow<T extends PresetItem>({ items, onSelect }: PresetRowProps<T>) {
  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{en.presets.tryThis}</span>
      <div className={styles.row} role="group" aria-label={en.presets.tryThis}>
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={styles.preset}
            onClick={() => onSelect(item)}
          >
            <span className={styles.presetLabel}>{item.label}</span>
            <span className={styles.presetDetail}>{item.detail}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
