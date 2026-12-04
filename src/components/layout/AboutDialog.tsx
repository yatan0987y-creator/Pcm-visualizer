import { useRef } from 'react'
import { en } from '../../i18n/en'
import styles from './AboutDialog.module.css'

/**
 * The About button and the native modal dialog it opens.
 *
 * A real `<dialog>` opened with `showModal()` gives us the hard parts for free:
 * the rest of the page becomes inert, Tab is trapped inside, and Escape closes.
 * Focus is handed back to the trigger on close, because a student who pressed
 * About must land back on About.
 */
export function AboutDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const open = () => {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }

  const close = () => dialogRef.current?.close()

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        onClick={open}
      >
        {en.about.open}
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="about-title"
        onClose={() => triggerRef.current?.focus()}
      >
        <div className={styles.head}>
          <h2 id="about-title" className={styles.title}>
            {en.about.title}
          </h2>
          <button
            type="button"
            className={styles.close}
            aria-label={en.about.close}
            onClick={close}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>

        <p className={styles.intro}>{en.about.intro}</p>

        <h3 className={styles.subhead}>{en.about.formulasTitle}</h3>
        <dl className={styles.formulas}>
          {en.about.formulas.map((entry) => (
            <div key={entry.module} className={styles.row}>
              <dt className={styles.module}>{entry.module}</dt>
              <dd className={styles.lines}>
                {entry.lines.map((line) => (
                  <span key={line} className={styles.line}>
                    {line}
                  </span>
                ))}
              </dd>
            </div>
          ))}
        </dl>

        <p className={styles.credit}>{en.about.credit}</p>
      </dialog>
    </>
  )
}
