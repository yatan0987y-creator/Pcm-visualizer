import type { SolutionStep } from '../../components/ui/SolutionSteps'
import { en } from '../../i18n/en'
import { formatNumber } from '../../lib/number'
import type { CircuitResult } from '../../physics/circuits'

const copy = en.modules.circuits

/**
 * The three worked steps of PRD 5.4 with the student's own numbers substituted:
 * equivalent resistance, total current, then every resistor. The mode and the
 * resistor list come from the solved result, so the text can never describe a
 * circuit other than the one on the canvas.
 */
export function circuitSolution(result: CircuitResult): SolutionStep[] {
  const series = result.mode === 'series'
  return [
    {
      title: copy.solution[0],
      formula: series
        ? String.raw`R_{eq} = R_1 + R_2 + \dots + R_n`
        : String.raw`\frac{1}{R_{eq}} = \frac{1}{R_1} + \frac{1}{R_2} + \dots + \frac{1}{R_n}`,
      substitution:
        result.resistors
          .map((resistor) => String.raw`${formatNumber(resistor.resistance)}\ \Omega`)
          .join(series ? ' + ' : String.raw`\ \parallel\ `) +
        String.raw` = ${formatNumber(result.equivalentResistance)}\ \Omega`,
    },
    {
      title: copy.solution[1],
      formula: String.raw`I = \frac{V}{R_{eq}}`,
      substitution:
        String.raw`I = \frac{${formatNumber(result.voltage)}}{${formatNumber(
          result.equivalentResistance,
        )}} = ${formatNumber(result.totalCurrent)}\ \text{A}`,
    },
    {
      title: copy.solution[2],
      formula: series
        ? String.raw`V_i = I R_i,\quad P_i = V_i I`
        : String.raw`I_i = \frac{V}{R_i},\quad P_i = V I_i`,
      substitution: result.resistors
        .map(
          (resistor, index) =>
            String.raw`R_{${index + 1}}: ` +
            String.raw`${formatNumber(resistor.voltage)}\ \text{V},\ ` +
            String.raw`${formatNumber(resistor.current)}\ \text{A},\ ` +
            String.raw`${formatNumber(resistor.power)}\ \text{W}`,
        )
        .join(String.raw`\quad `),
    },
  ]
}
