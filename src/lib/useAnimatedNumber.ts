import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../canvas/useReducedMotion'

/** Longest a value takes to glide to a new result (PRD 6 asks for under 200 ms). */
const DURATION_MS = 160

/**
 * Ease a displayed number towards its target, so results glide instead of
 * jumping when a slider moves (PRD 6, "Interaction details").
 *
 * The tween starts from whatever is currently on screen, so a second change
 * mid-glide continues from the visible value instead of snapping back. Reduced
 * motion, or a target that cannot be shown (NaN / Infinity), snaps at once.
 */
export function useAnimatedNumber(target: number): number {
  const reducedMotion = useReducedMotion()
  const [display, setDisplay] = useState(target)
  const shownRef = useRef(target)

  useEffect(() => {
    const from = shownRef.current

    if (reducedMotion || !Number.isFinite(target) || from === target) {
      shownRef.current = target
      setDisplay(target)
      return
    }

    let frame = 0
    let startedAt = 0

    const tick = (now: number) => {
      if (startedAt === 0) startedAt = now
      const progress = Math.min((now - startedAt) / DURATION_MS, 1)
      // Ease-out cubic: quick off the mark, settling onto the new value.
      const eased = 1 - (1 - progress) ** 3
      shownRef.current = progress < 1 ? from + (target - from) * eased : target
      setDisplay(shownRef.current)
      if (progress < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, reducedMotion])

  return display
}
