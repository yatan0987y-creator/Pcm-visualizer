import type { ResultItem } from '../../components/ui/ResultsList'
import { en } from '../../i18n/en'
import type { FreeFallResult } from '../../physics/freefall'

const copy = en.modules['free-fall']

/**
 * The two end results of PRD 5.2 plus the live state at time t. Height and speed
 * are passed in rather than derived here: they follow the animation clock, not
 * the solver, so the panel and the canvas can never disagree.
 */
export function freeFallResults(
  result: FreeFallResult,
  currentHeight: number,
  currentSpeed: number,
): ResultItem[] {
  return [
    {
      label: copy.results.timeToGround,
      symbol: 'T',
      value: result.timeToGround,
      unit: en.units.second,
      hint: copy.hints.timeToGround,
      emphasis: true,
    },
    {
      label: copy.results.impactSpeed,
      symbol: 'v',
      value: result.impactSpeed,
      unit: en.units.metrePerSecond,
      hint: copy.hints.impactSpeed,
      emphasis: true,
    },
    {
      label: copy.results.heightNow,
      symbol: 'h',
      value: currentHeight,
      unit: en.units.metre,
      hint: copy.hints.heightNow,
    },
    {
      label: copy.results.speedNow,
      value: currentSpeed,
      unit: en.units.metrePerSecond,
      hint: copy.hints.speedNow,
    },
  ]
}
