import { useId, useState, type CSSProperties } from 'react'
import { en } from '../../i18n/en'
import styles from './Slider.module.css'

type SliderProps = {
  label: string
  /** Current value, always inside [min, max]. */
  value: number
  min: number
  max: number
  step: number
  /** Shown after the number, e.g. "m/s". */
  unit: string
  /** Decimals for the readout; also the step precision. */
  decimals?: number
  /** One short line under the track, e.g. "default 20". */
  hint?: string
  onChange: (value: number) => void
}

/**
 * Labelled range control with a live readout. The number field beside the range
 * lets a student type an exact value, which is then clamped to the same range.
 * A typed value outside that range is clamped and reported inline, never with a
 * dialog (PRD 6, "States").
 */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  decimals = 0,
  hint,
  onChange,
}: SliderProps) {
  const id = useId()
  const [notice, setNotice] = useState<string | null>(null)
  // A parent that hands us NaN must not blank the control out: show the floor.
  const current = Number.isFinite(value) ? value : min

  const commit = (raw: string) => {
    // An empty field is mid-edit, not an error.
    if (raw.trim() === '') return
    const parsed = Number.parseFloat(raw)
    if (!Number.isFinite(parsed)) {
      setNotice(en.slider.outOfRange(String(min), String(max), unit))
      return
    }
    if (parsed < min || parsed > max) {
      setNotice(en.slider.outOfRange(String(min), String(max), unit))
      onChange(Math.min(Math.max(parsed, min), max))
      return
    }
    setNotice(null)
    onChange(parsed)
  }

  /** Amber share of the track, so the fill ends exactly under the thumb (PRD 7). */
  const fill = max > min ? ((current - min) / (max - min)) * 100 : 0

  return (
    <div className={styles.slider}>
      <div className={styles.head}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <div className={styles.readout}>
          <input
            className={styles.number}
            type="number"
            inputMode="decimal"
            value={Number(current.toFixed(decimals))}
            min={min}
            max={max}
            step={step}
            aria-label={en.slider.value(label)}
            onChange={(event) => commit(event.target.value)}
          />
          <span className={styles.unit}>{unit}</span>
        </div>
      </div>

      <input
        id={id}
        className={styles.range}
        type="range"
        min={min}
        max={max}
        step={step}
        value={current}
        onChange={(event) => commit(event.target.value)}
        style={{ '--fill': `${fill}%` } as CSSProperties}
      />

      <div className={styles.foot}>
        <span className={styles.bound}>{min}</span>
        {notice ? (
          <span className={styles.notice} role="status">
            {notice}
          </span>
        ) : hint ? (
          <span className={styles.hint}>{hint}</span>
        ) : null}
        <span className={styles.bound}>{max}</span>
      </div>
    </div>
  )
}
