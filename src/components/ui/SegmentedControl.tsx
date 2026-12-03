import styles from './SegmentedControl.module.css'

export type SegmentOption<T extends string> = { value: T; label: string }

type SegmentedControlProps<T extends string> = {
  /** Group label, also used as the accessible name for the group. */
  label: string
  options: SegmentOption<T>[]
  value: T
  onChange: (value: T) => void
}

/**
 * Two-to-four mutually exclusive options laid out as one track. Used for the
 * circuit mode, the gravity presets and the playback speed.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div className={styles.wrap}>
      <span className={styles.label}>{label}</span>
      <div className={styles.track} role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={styles.segment}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
