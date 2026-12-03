import { Panel } from '../../components/ui/Panel'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import type { TargetVerdict } from '../../physics/projectile'
import styles from '../moduleStyles.module.css'

const copy = en.modules.projectile.challenge

type ChallengePanelProps = {
  /** Distance to the middle of the target, m. */
  target: number
  /** Shots fired at this target. */
  attempts: number
  /** How the last shot landed, or null before the first launch. */
  verdict: TargetVerdict | null
  onLaunch: () => void
  onNewTarget: () => void
}

/**
 * Challenge mode (PRD 5.1, P1): one random target on the ground, a launch
 * button, the verdict with its distance error and an attempt counter.
 */
export function ChallengePanel({
  target,
  attempts,
  verdict,
  onLaunch,
  onNewTarget,
}: ChallengePanelProps) {
  return (
    <Panel label={copy.title}>
      <dl className={styles.scoreRow}>
        <div className={styles.score}>
          <dt className={styles.scoreLabel}>{copy.target}</dt>
          <dd className={styles.scoreValue}>
            {formatNumber(target, 1)} {en.units.metre}
          </dd>
        </div>
        <div className={styles.score}>
          <dt className={styles.scoreLabel}>{copy.attempts}</dt>
          <dd className={styles.scoreValue}>{attempts}</dd>
        </div>
      </dl>

      <div className={styles.pinActions}>
        <button type="button" className={styles.pinButton} onClick={onLaunch}>
          {copy.launch}
        </button>
        <button type="button" className={styles.clearButton} onClick={onNewTarget}>
          {copy.newTarget}
        </button>
      </div>

      {verdict ? (
        <p className={styles.verdict} role="status">
          <span className={verdict.hit ? styles.hit : styles.miss}>
            {verdict.hit ? copy.hit : copy.miss}
          </span>
          {` — ${copy.error} ${formatNumber(verdict.error)} ${en.units.metre}`}
          {verdict.hit ? '' : `, ${verdict.short ? copy.short : copy.long}`}
        </p>
      ) : (
        <p className={styles.pinEmpty}>{copy.idle}</p>
      )}
    </Panel>
  )
}
