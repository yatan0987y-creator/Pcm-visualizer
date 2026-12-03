import { Panel } from '../../components/ui/Panel'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import type { FreeFallResult } from '../../physics/freefall'
import styles from '../moduleStyles.module.css'

const copy = en.modules['free-fall']

type Drop = { label: string; result: FreeFallResult }

type ComparePanelProps = {
  /** The drop the sliders control. */
  first: Drop
  /** The drop under the second gravity preset. */
  second: Drop
}

/**
 * Compare mode (PRD 5.2, P1): the two drops side by side, plus the difference
 * that makes the point — on the Moon the same fall takes much longer.
 */
export function ComparePanel({ first, second }: ComparePanelProps) {
  const timeGap = Math.abs(second.result.timeToGround - first.result.timeToGround)
  const speedGap = Math.abs(second.result.impactSpeed - first.result.impactSpeed)

  return (
    <Panel label={copy.compare.title}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <caption>{copy.compare.caption}</caption>
          <thead>
            <tr>
              <th scope="col">{copy.compare.gravity}</th>
              <th scope="col">{copy.results.timeToGround}</th>
              <th scope="col">{copy.results.impactSpeed}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{first.label}</td>
              <td>
                {formatNumber(first.result.timeToGround)} {en.units.second}
              </td>
              <td>
                {formatNumber(first.result.impactSpeed)} {en.units.metrePerSecond}
              </td>
            </tr>
            <tr>
              <td>{second.label}</td>
              <td>
                {formatNumber(second.result.timeToGround)} {en.units.second}
              </td>
              <td>
                {formatNumber(second.result.impactSpeed)} {en.units.metrePerSecond}
              </td>
            </tr>
            <tr>
              <td>{copy.compare.difference}</td>
              <td>
                {formatNumber(timeGap)} {en.units.second}
              </td>
              <td>
                {formatNumber(speedGap)} {en.units.metrePerSecond}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Panel>
  )
}
