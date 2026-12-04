import { en } from '../../i18n/en'
import styles from './Playback.module.css'

type PlaybackProps = {
  playing: boolean
  /** Playback multiplier, 0.25 / 0.5 / 1 / 2. */
  speed: number
  onToggle: () => void
  onReset: () => void
  onSpeedChange: (speed: number) => void
  /** Hidden for ambient animations such as the circuit current. */
  showSpeed?: boolean
}

/** The four playback speeds the PRD asks for (5.1). */
const SPEEDS = [0.25, 0.5, 1, 2]

/** Play / pause, reset and playback speed, with a keyboard hint underneath. */
export function Playback({
  playing,
  speed,
  onToggle,
  onReset,
  onSpeedChange,
  showSpeed = true,
}: PlaybackProps) {
  return (
    <div className={styles.playback}>
      <div className={styles.buttons}>
        {/*
         * The name itself says what the next press does ("Play" → "Pause"), so
         * there is no aria-pressed here: a toggle state on top of a changing
         * name makes a screen reader announce the same fact twice.
         */}
        <button
          type="button"
          className={styles.primary}
          onClick={onToggle}
          aria-label={playing ? en.playback.pause : en.playback.play}
        >
          <span aria-hidden="true" className={styles.glyph} data-playing={playing}>
            {playing ? '❚❚' : '▶'}
          </span>
          {playing ? en.playback.pause : en.playback.play}
        </button>

        <button type="button" className={styles.secondary} onClick={onReset}>
          {en.playback.reset}
        </button>
      </div>

      {showSpeed ? (
        <div className={styles.speed}>
          <span className={styles.speedLabel}>{en.playback.speedLabel}</span>
          <div className={styles.speedTrack} role="group" aria-label={en.playback.speedLabel}>
            {SPEEDS.map((option) => (
              <button
                key={option}
                type="button"
                className={styles.speedOption}
                aria-pressed={option === speed}
                onClick={() => onSpeedChange(option)}
              >
                {option}×
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <p className={styles.hint}>{en.playback.hint}</p>
    </div>
  )
}


