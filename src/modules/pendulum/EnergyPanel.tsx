import { Panel } from '../../components/ui/Panel'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import styles from '../moduleStyles.module.css'

const copy = en.modules.pendulum

/** The three energies `pendulumEnergy` returns. */
type Energy = { kinetic: number; potential: number; total: number }

type EnergyRowProps = { label: string; percent: number; value: number; tone: string }

/** One energy bar: the label, its share of the total, and the value in joules. */
function EnergyRow({ label, percent, value, tone }: EnergyRowProps) {
  return (
    <div className={styles.energyRow}>
      <span className={styles.energyLabel}>{label}</span>
      <span className={styles.energyTrack}>
        <span className={`${styles.energyFill} ${tone}`} style={{ width: `${percent}%` }} />
      </span>
      <span className={styles.energyValue}>
        {formatNumber(value)} {en.units.joule}
      </span>
    </div>
  )
}

type EnergyPanelProps = {
  /** Kinetic and potential energy at this instant. */
  energy: Energy
  /** Energy the release angle stores; the total must always match it. */
  totalEnergy: number
  /** Live angle in degrees, printed under the bars. */
  angleNow: number
}

/**
 * Energy panel (PRD 5.3): the kinetic and potential bars trade places while the
 * total stays put, which is the whole point of watching a swing.
 */
export function EnergyPanel({ energy, totalEnergy, angleNow }: EnergyPanelProps) {
  const share = (value: number) => (totalEnergy > 0 ? (value / totalEnergy) * 100 : 0)
  const rows = [
    { label: copy.energy.kinetic, percent: share(energy.kinetic), value: energy.kinetic, tone: styles.kinetic },
    { label: copy.energy.potential, percent: share(energy.potential), value: energy.potential, tone: styles.potential },
    { label: copy.energy.total, percent: 100, value: energy.total, tone: styles.total },
  ]

  return (
    <Panel label={copy.energy.title}>
      <div className={styles.energy}>
        {rows.map((row) => (
          <EnergyRow key={row.label} {...row} />
        ))}
        <p className={styles.energyFoot}>
          {copy.angleReadout}: {formatNumber(angleNow, 1)} {en.units.degree}
        </p>
      </div>
    </Panel>
  )
}
