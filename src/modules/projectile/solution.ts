import type { SolutionStep } from '../../components/ui/SolutionSteps'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import type { ProjectileInputs, ProjectileResult } from '../../physics/projectile'

const copy = en.modules.projectile

/**
 * The five worked steps of PRD 5.1, with the student's own numbers substituted:
 * resolve the velocity, time of flight, max height, range, impact velocity.
 * Pure data assembly, so it lives beside the module rather than inside it.
 */
export function projectileSolution(
  inputs: ProjectileInputs,
  result: ProjectileResult,
): SolutionStep[] {
  return [
    {
      title: copy.solution[0],
      formula: String.raw`u_x = u\cos\theta,\quad u_y = u\sin\theta`,
      substitution:
        String.raw`u_x = ${formatNumber(result.vx)},\quad u_y = ${formatNumber(result.vy0)}` +
        String.raw`\ \text{m/s}`,
    },
    {
      title: copy.solution[1],
      formula: String.raw`T = \frac{u_y + \sqrt{u_y^2 + 2gh}}{g}`,
      substitution:
        String.raw`T = \frac{${formatNumber(result.vy0)} + \sqrt{${formatNumber(result.vy0)}^2 + ` +
        String.raw`2(${formatNumber(inputs.gravity)})(${formatNumber(inputs.height)})}}` +
        String.raw`{${formatNumber(inputs.gravity)}} = ${formatNumber(result.timeOfFlight)}` +
        String.raw`\ \text{s}`,
    },
    {
      title: copy.solution[2],
      formula: String.raw`H = h + \frac{u_y^2}{2g}`,
      substitution:
        String.raw`H = ${formatNumber(inputs.height)} + \frac{${formatNumber(result.vy0)}^2}` +
        String.raw`{2(${formatNumber(inputs.gravity)})} = ${formatNumber(result.maxHeight)}` +
        String.raw`\ \text{m}`,
    },
    {
      title: copy.solution[3],
      formula: String.raw`R = u_x T`,
      substitution:
        String.raw`R = (${formatNumber(result.vx)})(${formatNumber(result.timeOfFlight)}) = ` +
        String.raw`${formatNumber(result.range)}\ \text{m}`,
    },
    {
      title: copy.solution[4],
      formula: String.raw`v = \sqrt{u_x^2 + (gT - u_y)^2}`,
      substitution:
        String.raw`v = ${formatNumber(result.impactSpeed)}\ \text{m/s at }` +
        String.raw`${formatNumber(result.impactAngleDeg)}^\circ`,
    },
  ]
}
