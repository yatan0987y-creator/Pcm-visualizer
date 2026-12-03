import type { SolutionStep } from '../../components/ui/SolutionSteps'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import type { FreeFallInputs, FreeFallResult } from '../../physics/freefall'

const copy = en.modules['free-fall']

/**
 * The two worked steps of PRD 5.2 — time to ground, then impact speed — with the
 * student's own numbers substituted. Pure data, kept beside the module.
 */
export function freeFallSolution(
  inputs: FreeFallInputs,
  result: FreeFallResult,
): SolutionStep[] {
  return [
    {
      title: copy.solution[0],
      formula: String.raw`T = \frac{-v_0 + \sqrt{v_0^2 + 2gh}}{g}`,
      substitution:
        String.raw`T = \frac{-${formatNumber(inputs.initialSpeed)} + \sqrt{${formatNumber(
          inputs.initialSpeed,
        )}^2 + 2(${formatNumber(inputs.gravity)})(${formatNumber(inputs.height)})}}` +
        String.raw`{${formatNumber(inputs.gravity)}} = ${formatNumber(result.timeToGround)}\ \text{s}`,
    },
    {
      title: copy.solution[1],
      formula: String.raw`v = \sqrt{v_0^2 + 2gh}`,
      substitution:
        String.raw`v = \sqrt{${formatNumber(inputs.initialSpeed)}^2 + 2(${formatNumber(
          inputs.gravity,
        )})(${formatNumber(inputs.height)})} = ${formatNumber(result.impactSpeed)}` +
        String.raw`\ \text{m/s}`,
    },
  ]
}
