import styles from './Toggle.module.css'

type ToggleProps = {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  /** Short line under the label. */
  hint?: string
}

/** Boolean control with a switch look; the whole row is one button. */
export function Toggle({ label, checked, onChange, hint }: ToggleProps) {
  return (
    <button
      type="button"
      className={styles.toggle}
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
    >
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        {hint ? <span className={styles.hint}>{hint}</span> : null}
      </span>
      <span className={styles.switch} data-on={checked} aria-hidden="true">
        <span className={styles.knob} />
      </span>
    </button>
  )
}
