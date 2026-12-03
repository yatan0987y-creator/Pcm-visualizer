import { useMemo } from 'react'
import katex from 'katex'
import styles from './Formula.module.css'

type FormulaProps = {
  /** KaTeX source, e.g. "T = \\frac{2u\\sin\\theta}{g}". */
  tex: string
  /** Block formulas sit on their own line, centred. */
  display?: boolean
  /** Optional caption under the formula. */
  caption?: string
}

/**
 * KaTeX-rendered maths. KaTeX output is static markup for a trusted string we
 * write ourselves, so there is no user HTML flowing into the DOM.
 */
export function Formula({ tex, display = false, caption }: FormulaProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        throwOnError: false,
        displayMode: display,
        output: 'html',
        strict: 'ignore',
      }),
    [tex, display],
  )

  return (
    <figure className={styles.figure}>
      <div className={styles.math} dangerouslySetInnerHTML={{ __html: html }} />
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  )
}
