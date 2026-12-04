import { useEffect } from 'react'

/** True when the user is typing into a field, so shortcuts must stay quiet. */
function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

/**
 * True when Space has a native meaning on the focused element. Buttons, links,
 * switches and the dialog's own controls all activate with Space, so the page
 * shortcut has to stand down or the keyboard user loses those controls.
 */
function isActivatable(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return target.closest('button, a[href], summary, [role="button"], [role="switch"]') !== null
}

/**
 * Space to play/pause and R to reset, as promised in the playback hint. Both
 * keys are ignored while a slider, number field or activatable control has
 * focus, so nothing steals a keystroke the student meant for that control.
 */
export function usePlaybackKeys(onToggle: () => void, onReset: () => void): void {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.repeat) return
      if (isTyping(event.target)) return

      if (event.key === ' ' || event.code === 'Space') {
        // Space already activates the focused button, link or switch, so
        // intercepting it there would make those controls unusable from the
        // keyboard. Only the page itself plays with Space.
        if (isActivatable(event.target)) return
        event.preventDefault()
        onToggle()
        return
      }
      if (event.key === 'r' || event.key === 'R') {
        onReset()
      }
    }

    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onToggle, onReset])
}
