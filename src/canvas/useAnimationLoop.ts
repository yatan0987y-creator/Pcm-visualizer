import { useEffect, useRef } from 'react'

/**
 * Time-based animation loop.
 *
 * `step` receives the seconds elapsed since the previous frame, already
 * multiplied by the playback speed, so motion never depends on the frame rate.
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
      if (last !== 0) {
        // Cap the delta: a backgrounded tab must not teleport the simulation.
        const delta = Math.min((now - last) / 1000, 0.05) * speed
        stepRef.current(delta)
      }
      last = now
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, speed])
}
