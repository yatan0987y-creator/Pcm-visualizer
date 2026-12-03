import { useEffect, useRef, useState } from 'react'
import { en } from '../../i18n/en'
import styles from './ShareLink.module.css'

/** How long the confirmation stays up, in ms. */
const CONFIRM_MS = 1800

/**
 * Copy with the async clipboard API, falling back to a temporary field for
 * browsers that block it on a non-secure origin. Returns whether it worked.
 */
async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Permission denied or insecure context: try the manual route instead.
  }
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.position = 'fixed'
  field.style.opacity = '0'
  document.body.appendChild(field)
  field.select()
  const copied = document.execCommand('copy')
  document.body.removeChild(field)
  return copied
}

/**
 * "Copy link": puts the current setup on the clipboard and confirms briefly.
 * The button keeps a stable accessible name, and the confirmation is announced
 * through a polite live region rather than shouted as a new label.
 */
export function ShareLink({ href }: { href: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const onCopy = async () => {
    if (!(await copyText(href))) return
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), CONFIRM_MS)
  }

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={copied ? `${styles.button} ${styles.copied}` : styles.button}
        onClick={onCopy}
        aria-label={en.share.copy}
      >
        {copied ? en.share.copied : en.share.copy}
      </button>
      <span className={styles.status} aria-live="polite">
        {copied ? en.share.copied : ''}
      </span>
    </div>
  )
}
