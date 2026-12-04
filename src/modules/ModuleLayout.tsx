import { useEffect, useRef, type ReactNode } from 'react'
import { StageCanvas } from '../canvas/StageCanvas'
import type { DrawFn } from '../canvas/types'
import { Panel } from '../components/ui/Panel'
import { Tag } from '../components/ui/Tag'
import { en } from '../i18n/en'
import { usePlaybackKeys } from '../lib/usePlaybackKeys'
import type { ModuleSpec } from './moduleSpecs'
import styles from './ModuleLayout.module.css'

type SymbolEntry = { symbol: string; meaning: string }

type ModuleLayoutProps = {
  spec: ModuleSpec
  /** Text alternative for the canvas, describing what it currently shows. */
  canvasLabel: string
  draw: DrawFn
  /** Sliders, mode switches and any module-specific extras. */
  controls: ReactNode
  /** Play / pause / reset strip under the canvas. */
  playback: ReactNode
  /** Live numbers for the results panel. */
  results: ReactNode
  /** Worked solution steps. */
  solution: ReactNode
  /** Every symbol the module uses, defined once and reused by the result labels. */
  symbols: SymbolEntry[]
  /** Anything extra that belongs under the results, e.g. the pin list. */
  extras?: ReactNode
  /** Small control in the title row, e.g. the "Copy link" button. */
  action?: ReactNode
  /** One mono line under the canvas, e.g. a reading hint. */
  note?: string
  onTogglePlay: () => void
  onReset: () => void
}

/**
 * Shared module frame: title block, canvas, playback and the worked solution
 * down the main column; inputs, results and extras on the right. One column
 * below 1100px with the canvas first, so the picture leads on a phone.
 */
export function ModuleLayout({
  spec,
  canvasLabel,
  draw,
  controls,
  playback,
  results,
  solution,
  symbols,
  extras,
  action,
  note,
  onTogglePlay,
  onReset,
}: ModuleLayoutProps) {
  usePlaybackKeys(onTogglePlay, onReset)
  const titleRef = useRef<HTMLHeadingElement>(null)

  /*
   * Arriving from the module rail should land on the new module's title, not
   * back at the top of the rail. Focus only moves when the press came from a
   * nav, so a page load or a pasted hash leaves the student's focus alone.
   */
  useEffect(() => {
    const active = document.activeElement
    if (!active || !active.closest('nav')) return
    titleRef.current?.focus()
  }, [spec.id])

  return (
    <article className={styles.module} aria-labelledby={`${spec.id}-title`}>
      <div className={styles.stage}>
        <header className={styles.stageHeader}>
          <div className={styles.meta}>
            <span className={styles.kicker}>{en.frame.kicker(spec.number)}</span>
            <Tag>{spec.navLabel}</Tag>
            {action ? <div className={styles.action}>{action}</div> : null}
          </div>
          <h1 id={`${spec.id}-title`} ref={titleRef} tabIndex={-1} className={styles.title}>
            {spec.title}
          </h1>
          <p className={styles.tagline}>{spec.tagline}</p>
          <p className={styles.insight}>
            <span className={styles.insightLabel}>{en.frame.tryThis}</span>
            {spec.insight}
          </p>
        </header>

        <div className={styles.canvasHost}>
          <StageCanvas label={canvasLabel} draw={draw} />
        </div>

        {note ? <p className={styles.note}>{note}</p> : null}
        {playback}

        <Panel label={en.panel.solution}>
          {solution}
          <div className={styles.symbols}>
            <h3 className={styles.symbolsLabel}>{en.panel.symbols}</h3>
            <dl className={styles.symbolList}>
              {symbols.map((entry) => (
                <div key={entry.symbol} className={styles.symbolRow}>
                  <dt className={styles.symbolKey}>{entry.symbol}</dt>
                  <dd className={styles.symbolValue}>{entry.meaning}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
      </div>

      <aside className={styles.side} aria-label={en.frame.detailsLabel(spec.title)}>
        <Panel label={en.panel.inputs}>{controls}</Panel>
        <Panel label={en.panel.results}>{results}</Panel>
        {extras}
      </aside>
    </article>
  )
}
