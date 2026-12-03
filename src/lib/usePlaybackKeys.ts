import { useEffect } from 'react'

/** True when the user is typing into a field, so shortcuts must stay quiet. */
function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable
}

/**
 * Space to play/pause and R to reset, as promised in the playback hint. Both
 * keys are ignored while a slider or number field has focus.
 */
export function usePlaybackKeys(onToggle: () => void, onReset: () => void): void {
  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(event.target)) return

      if (event.key === ' ' || event.code === 'Space') {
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
