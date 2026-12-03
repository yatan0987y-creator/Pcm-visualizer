import { en } from '../../i18n/en'
import { Formula } from './Formula'
import styles from './SolutionSteps.module.css'

export type SolutionStep = {
  /** What is being worked out, e.g. "Time of flight". */
  title: string
  /** Symbolic form, in KaTeX. */
  formula: string
  /** Same formula with this run's numbers substituted, in KaTeX. */
  substitution?: string
  /** One line tying the number back to the picture. */
  note?: string
}

/**
 * Worked solution: the symbolic formula first, then the same line with the
 * student's own numbers, so the arithmetic can be followed step by step.
 */
export function SolutionSteps({ steps }: { steps: SolutionStep[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step, index) => (
        <li key={step.title} className={styles.step}>
          <div className={styles.head}>
            <span className={styles.index} aria-hidden="true">
              {index + 1}
            </span>
            <h3 className={styles.title}>{step.title}</h3>
          </div>
          <Formula tex={step.formula} caption={en.solution.formula} />
          {step.substitution ? (
            <Formula tex={step.substitution} caption={en.solution.substitution} />
          ) : null}
          {step.note ? <p className={styles.note}>{step.note}</p> : null}
        </li>
      ))}
    </ol>
  )
}
