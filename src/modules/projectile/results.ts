import type { ResultItem } from '../../components/ui/ResultsList'
import { en } from '../../i18n/en'
import type { ProjectileResult } from '../../physics/projectile'

const copy = en.modules.projectile

/**
 * The five live results of PRD 5.1, in the order the PRD lists them. Time of
 * flight and range carry the emphasis because they are what a student changes
 * the angle to control.
 */
export function projectileResults(result: ProjectileResult): ResultItem[] {
  return [
    {
      label: copy.results.timeOfFlight,
      symbol: 'T',
      value: result.timeOfFlight,
      unit: en.units.second,
      hint: copy.hints.timeOfFlight,
      emphasis: true,
    },
    {
      label: copy.results.maxHeight,
      symbol: 'H',
      value: result.maxHeight,
      unit: en.units.metre,
      hint: copy.hints.maxHeight,
    },
    {
      label: copy.results.range,
      symbol: 'R',
      value: result.range,
      unit: en.units.metre,
      hint: copy.hints.range,
      emphasis: true,
    },
    {
      label: copy.results.impactSpeed,
      symbol: 'v',
      value: result.impactSpeed,
      unit: en.units.metrePerSecond,
      hint: copy.hints.impactSpeed,
    },
    {
      label: copy.results.impactAngle,
      value: result.impactAngleDeg,
      unit: en.units.degree,
      hint: copy.hints.impactAngle,
    },
  ]
}
