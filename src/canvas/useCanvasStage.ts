import { useEffect, useRef, useState } from 'react'
import type { DrawFn } from './types'
import { readTheme } from './theme'

type StageSize = { width: number; height: number; dpr: number }

/**
 * Keep a canvas sized to its container in device pixels, then repaint through
 * the supplied pure draw function. Drawing happens in CSS pixels because the
 * context transform absorbs the device pixel ratio (crisp on retina, cheap fills).
 */
export function useCanvasStage(draw: DrawFn) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const drawRef = useRef<DrawFn>(draw)
  const [size, setSize] = useState<StageSize>({ width: 0, height: 0, dpr: 1 })
  // Canvas text does not reflow by itself, so repaint once the webfonts land.
  const [, forceRepaint] = useState(0)

  // Always paint with the latest draw function without re-registering observers.
  useEffect(() => {
    drawRef.current = draw
  })

  useEffect(() => {
    let cancelled = false
    document.fonts.ready.then(() => {
      if (!cancelled) forceRepaint((tick) => tick + 1)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const host = canvas?.parentElement
    if (!canvas || !host) return

    const measure = () => {
      const rect = host.getBoundingClientRect()
      // Cap the ratio: a 3x buffer is already plenty and keeps fills cheap.
      const dpr = Math.min(window.devicePixelRatio || 1, 3)
      const width = Math.max(1, Math.round(rect.width))
      const height = Math.max(1, Math.round(rect.height))
      setSize((prev) =>
        prev.width === width && prev.height === height && prev.dpr === dpr ? prev : { width, height, dpr },
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(host)
    // devicePixelRatio changes when the window moves between monitors or zooms.
    window.addEventListener('resize', measure)

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  // Resize the backing buffer only when the measured size changes: assigning
  // width/height clears the canvas, so it must not happen on every frame.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width === 0 || size.height === 0) return

    const pixelWidth = Math.round(size.width * size.dpr)
    const pixelHeight = Math.round(size.height * size.dpr)
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight
  }, [size])

  /**
   * Repaint after *every* render on purpose: an animation tick, a slider move
   * and the webfont swap all have to reach the canvas, and the draw function is
   * the only source of truth for what is on screen.
   */
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width === 0 || size.height === 0) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0)
    drawRef.current(ctx, size.width, size.height, readTheme())
  })

  return canvasRef
}
