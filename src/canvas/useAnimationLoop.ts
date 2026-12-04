import { useEffect, useRef } from 'react'
import { stepSeconds } from '../lib/frame'

/**
 * Time-based animation loop.
 *
 * `step` receives the seconds elapsed since the previous frame, already
 * multiplied by the playback speed, so motion never depends on the frame rate.
 * The delta maths lives in lib/frame so it can be tested without a browser.
 */
export function useAnimationLoop(
  active: boolean,
  speed: number,
  step: (deltaSeconds: number) => void,
): void {
  const stepRef = useRef(step)

  // Keep the latest closure without restarting the loop on every render.
  useEffect(() => {
    stepRef.current = step
  })

  useEffect(() => {
    if (!active) return

    let frame = 0
    let last = 0

    const tick = (now: number) => {
      const delta = stepSeconds(last, now, speed)
      if (delta > 0) stepRef.current(delta)
      last = now
      frame = requestAnimationFrame(tick)
    }

    // Unmounting (switching module, or pausing) cancels the frame, so no loop
    // outlives the screen that started it.
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, speed])
}
